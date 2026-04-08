// 성경 서 이름 매핑 (영어 키 → 한국어 이름)
// testament: 'old' = 구약, 'new' = 신약

export const BOOKS = [
  // 구약 (39권)
  { id: 'Genesis', name: '창세기', testament: 'old', chapters: 50 },
  { id: 'Exodus', name: '출애굽기', testament: 'old', chapters: 40 },
  { id: 'Leviticus', name: '레위기', testament: 'old', chapters: 27 },
  { id: 'Numbers', name: '민수기', testament: 'old', chapters: 36 },
  { id: 'Deuteronomy', name: '신명기', testament: 'old', chapters: 34 },
  { id: 'Joshua', name: '여호수아', testament: 'old', chapters: 24 },
  { id: 'Judges', name: '사사기', testament: 'old', chapters: 21 },
  { id: 'Ruth', name: '룻기', testament: 'old', chapters: 4 },
  { id: '1Samuel', name: '사무엘상', testament: 'old', chapters: 31 },
  { id: '2Samuel', name: '사무엘하', testament: 'old', chapters: 24 },
  { id: '1Kings', name: '열왕기상', testament: 'old', chapters: 22 },
  { id: '2Kings', name: '열왕기하', testament: 'old', chapters: 25 },
  { id: '1Chronicles', name: '역대상', testament: 'old', chapters: 29 },
  { id: '2Chronicles', name: '역대하', testament: 'old', chapters: 36 },
  { id: 'Ezra', name: '에스라', testament: 'old', chapters: 10 },
  { id: 'Nehemiah', name: '느헤미야', testament: 'old', chapters: 13 },
  { id: 'Esther', name: '에스더', testament: 'old', chapters: 10 },
  { id: 'Job', name: '욥기', testament: 'old', chapters: 42 },
  { id: 'Psalms', name: '시편', testament: 'old', chapters: 150 },
  { id: 'Proverbs', name: '잠언', testament: 'old', chapters: 31 },
  { id: 'Ecclesiastes', name: '전도서', testament: 'old', chapters: 12 },
  { id: 'SongOfSolomon', name: '아가', testament: 'old', chapters: 8 },
  { id: 'Isaiah', name: '이사야', testament: 'old', chapters: 66 },
  { id: 'Jeremiah', name: '예레미야', testament: 'old', chapters: 52 },
  { id: 'Lamentations', name: '예레미야애가', testament: 'old', chapters: 5 },
  { id: 'Ezekiel', name: '에스겔', testament: 'old', chapters: 48 },
  { id: 'Daniel', name: '다니엘', testament: 'old', chapters: 12 },
  { id: 'Hosea', name: '호세아', testament: 'old', chapters: 14 },
  { id: 'Joel', name: '요엘', testament: 'old', chapters: 3 },
  { id: 'Amos', name: '아모스', testament: 'old', chapters: 9 },
  { id: 'Obadiah', name: '오바댜', testament: 'old', chapters: 1 },
  { id: 'Jonah', name: '요나', testament: 'old', chapters: 4 },
  { id: 'Micah', name: '미가', testament: 'old', chapters: 7 },
  { id: 'Nahum', name: '나훔', testament: 'old', chapters: 3 },
  { id: 'Habakkuk', name: '하박국', testament: 'old', chapters: 3 },
  { id: 'Zephaniah', name: '스바냐', testament: 'old', chapters: 3 },
  { id: 'Haggai', name: '학개', testament: 'old', chapters: 2 },
  { id: 'Zechariah', name: '스가랴', testament: 'old', chapters: 14 },
  { id: 'Malachi', name: '말라기', testament: 'old', chapters: 4 },

  // 신약 (27권)
  { id: 'Matthew', name: '마태복음', testament: 'new', chapters: 28 },
  { id: 'Mark', name: '마가복음', testament: 'new', chapters: 16 },
  { id: 'Luke', name: '누가복음', testament: 'new', chapters: 24 },
  { id: 'John', name: '요한복음', testament: 'new', chapters: 21 },
  { id: 'Acts', name: '사도행전', testament: 'new', chapters: 28 },
  { id: 'Romans', name: '로마서', testament: 'new', chapters: 16 },
  { id: '1Corinthians', name: '고린도전서', testament: 'new', chapters: 16 },
  { id: '2Corinthians', name: '고린도후서', testament: 'new', chapters: 13 },
  { id: 'Galatians', name: '갈라디아서', testament: 'new', chapters: 6 },
  { id: 'Ephesians', name: '에베소서', testament: 'new', chapters: 6 },
  { id: 'Philippians', name: '빌립보서', testament: 'new', chapters: 4 },
  { id: 'Colossians', name: '골로새서', testament: 'new', chapters: 4 },
  { id: '1Thessalonians', name: '데살로니가전서', testament: 'new', chapters: 5 },
  { id: '2Thessalonians', name: '데살로니가후서', testament: 'new', chapters: 3 },
  { id: '1Timothy', name: '디모데전서', testament: 'new', chapters: 6 },
  { id: '2Timothy', name: '디모데후서', testament: 'new', chapters: 4 },
  { id: 'Titus', name: '디도서', testament: 'new', chapters: 3 },
  { id: 'Philemon', name: '빌레몬서', testament: 'new', chapters: 1 },
  { id: 'Hebrews', name: '히브리서', testament: 'new', chapters: 13 },
  { id: 'James', name: '야고보서', testament: 'new', chapters: 5 },
  { id: '1Peter', name: '베드로전서', testament: 'new', chapters: 5 },
  { id: '2Peter', name: '베드로후서', testament: 'new', chapters: 3 },
  { id: '1John', name: '요한일서', testament: 'new', chapters: 5 },
  { id: '2John', name: '요한이서', testament: 'new', chapters: 1 },
  { id: '3John', name: '요한삼서', testament: 'new', chapters: 1 },
  { id: 'Jude', name: '유다서', testament: 'new', chapters: 1 },
  { id: 'Revelation', name: '요한계시록', testament: 'new', chapters: 22 },
];

export const getBooksByTestament = (testament) =>
  BOOKS.filter((b) => b.testament === testament);

export const getBookById = (id) => BOOKS.find((b) => b.id === id);

// 한국어 서 약어 매핑 (두란노 성경 강해)
const BOOK_ABBREV_KO = {
  Genesis:'gen',Exodus:'exo',Leviticus:'lev',Numbers:'num',Deuteronomy:'deu',
  Joshua:'jos',Judges:'jdg',Ruth:'rut','1Samuel':'1sa','2Samuel':'2sa',
  '1Kings':'1ki','2Kings':'2ki','1Chronicles':'1ch','2Chronicles':'2ch',
  Ezra:'ezr',Nehemiah:'neh',Esther:'est',Job:'job',Psalms:'psa',Proverbs:'pro',
  Ecclesiastes:'ecc',SongOfSolomon:'sng',Isaiah:'isa',Jeremiah:'jer',
  Lamentations:'lam',Ezekiel:'ezk',Daniel:'dan',Hosea:'hos',Joel:'jol',
  Amos:'amo',Obadiah:'oba',Jonah:'jon',Micah:'mic',Nahum:'nam',Habakkuk:'hab',
  Zephaniah:'zep',Haggai:'hag',Zechariah:'zec',Malachi:'mal',
  Matthew:'mat',Mark:'mrk',Luke:'luk',John:'jhn',Acts:'act',
  Romans:'rom','1Corinthians':'1co','2Corinthians':'2co',Galatians:'gal',
  Ephesians:'eph',Philippians:'php',Colossians:'col',
  '1Thessalonians':'1th','2Thessalonians':'2th',
  '1Timothy':'1ti','2Timothy':'2ti',Titus:'tit',Philemon:'phm',Hebrews:'heb',
  James:'jas','1Peter':'1pe','2Peter':'2pe','1John':'1jn','2John':'2jn','3John':'3jn',
  Jude:'jud',Revelation:'rev'
};

// 강해 URL 생성 (한국어 성경 강해 사이트)
export const getCommentaryUrl = (bookId, chapter) => {
  const abbrev = BOOK_ABBREV_KO[bookId] || bookId.toLowerCase();
  // 갓피플 성경 강해 (한국어)
  return `https://bible.godpeople.com/?search_type=chapter&book=${abbrev}&chapter=${chapter}`;
};

// BibleHub 영어 강해 URL
const BOOK_BIBLEHUB = {
  Genesis:'genesis',Exodus:'exodus',Leviticus:'leviticus',Numbers:'numbers',Deuteronomy:'deuteronomy',
  Joshua:'joshua',Judges:'judges',Ruth:'ruth','1Samuel':'1_samuel','2Samuel':'2_samuel',
  '1Kings':'1_kings','2Kings':'2_kings','1Chronicles':'1_chronicles','2Chronicles':'2_chronicles',
  Ezra:'ezra',Nehemiah:'nehemiah',Esther:'esther',Job:'job',Psalms:'psalms',Proverbs:'proverbs',
  Ecclesiastes:'ecclesiastes',SongOfSolomon:'songs',Isaiah:'isaiah',Jeremiah:'jeremiah',
  Lamentations:'lamentations',Ezekiel:'ezekiel',Daniel:'daniel',Hosea:'hosea',Joel:'joel',
  Amos:'amos',Obadiah:'obadiah',Jonah:'jonah',Micah:'micah',Nahum:'nahum',Habakkuk:'habakkuk',
  Zephaniah:'zephaniah',Haggai:'haggai',Zechariah:'zechariah',Malachi:'malachi',
  Matthew:'matthew',Mark:'mark',Luke:'luke',John:'john',Acts:'acts',
  Romans:'romans','1Corinthians':'1_corinthians','2Corinthians':'2_corinthians',Galatians:'galatians',
  Ephesians:'ephesians',Philippians:'philippians',Colossians:'colossians',
  '1Thessalonians':'1_thessalonians','2Thessalonians':'2_thessalonians',
  '1Timothy':'1_timothy','2Timothy':'2_timothy',Titus:'titus',Philemon:'philemon',Hebrews:'hebrews',
  James:'james','1Peter':'1_peter','2Peter':'2_peter','1John':'1_john','2John':'2_john','3John':'3_john',
  Jude:'jude',Revelation:'revelation'
};

export const getBibleHubUrl = (bookId, chapter) => {
  const slug = BOOK_BIBLEHUB[bookId] || bookId.toLowerCase();
  return `https://biblehub.com/${slug}/${chapter}.htm`;
};

// 네이버 성경 검색 URL
export const getNaverBibleUrl = (bookName, chapter) => {
  return `https://search.naver.com/search.naver?query=${encodeURIComponent(bookName + ' ' + chapter + '장 성경')}`;
};

// In God [성경 읽어주는 큰아들] 유튜브 전체 낭독 (단일 영상)
const YOUTUBE_LISTEN = {
  // 구약 - In God 채널
  Genesis: 'YvswlNYxvKA',
  Exodus: 'Aivgk3aP2Kg',
  Leviticus: 'ehlmGozmZ0g',
  Numbers: 'p9lxxgZTShE',
  Deuteronomy: '0fXzivdGptk',
  Joshua: '5blConAN5ms',
  Psalms: 'smk91lEDuno',
  Proverbs: 'aj-wM9BJWd4',
  Ecclesiastes: 'x-dLLqmtTVM',
  SongOfSolomon: '_2r1J-HdMao',
  Isaiah: 'Qt9y0W5QwyY',
  Jeremiah: '2fNBSv3cXYA',
  Lamentations: '_Wu5R8iLlg4',
  Ezekiel: 'b6lsiCCqUYU',
  Daniel: 'kDqWnOEDqJ4',
  Jonah: 'rhuLrax7go8',
  Malachi: 'LqUPWKGi7sk',
  // 신약 - In God 채널 (27권 전체)
  Matthew: '_j8vqBBQNpM',
  Mark: '0cPxvFzjkUA',
  Luke: 'nIQvYEH9c0k',
  John: '-z6T7t1e844',
  Acts: 'JBpDADjuQqw',
  Romans: 'SsACgFbXNxU',
  '1Corinthians': 'qxJwHo-OJI8',
  '2Corinthians': 'lUxs6kAZG9A',
  Galatians: 'NkopBXYdRuY',
  Ephesians: 'IzbYJR_8JRQ',
  Philippians: 'kzw4RhpEwms',
  Colossians: 'b9v-XOeGF6s',
  '1Thessalonians': 'cQmctqsW_Vw',
  '2Thessalonians': 'VMUQcIAfCNE',
  '1Timothy': 'RKZ9qFMM-b8',
  '2Timothy': 'yTQi6zY6TtM',
  Titus: 'IKFJVOIU418',
  Philemon: 'FMGuYGkw8R4',
  Hebrews: 'OR6D6v1PWvg',
  James: 'zNn7EzHwSqU',
  '1Peter': '89NzkQ80dWA',
  '2Peter': '0yPiBJHcAR4',
  '1John': 'e-Xuj6CRlV4',
  '2John': 'rewt82x46Fo',
  '3John': '65KWOBu6sIE',
  Jude: 'gIXdYxIneVY',
  Revelation: 'U14qfD8hmM8',
};

// 공동체성경읽기(@PRS) 장별 재생목록 (In God에 없는 구약 서)
const YOUTUBE_PLAYLIST = {
  '1Samuel': 'PLVcVykBcFZTT0WcqXi2INqLzK_3bfzfNf',
  '2Samuel': 'PLVcVykBcFZTSyNyRs04UMnAEwfuXqnwgy',
  '1Kings': 'PLVcVykBcFZTRtp1N60IeJxNq9mmiYYk3o',
  '2Kings': 'PLVcVykBcFZTQ4DAYRcmregW3ddGd-FUzO',
  '2Chronicles': 'PLVcVykBcFZTSJ3TqJKwK6Z_JGxWVh-4uE',
  Ezra: 'PLVcVykBcFZTTO2SZNoLAXvDGdrvS0beq9',
  Nehemiah: 'PLVcVykBcFZTRs1EXOW3cyKqLazLRMmJ6Q',
  Job: 'PLVcVykBcFZTQwB6_h2e9mygcTtubKoql_',
  Hosea: 'PLVcVykBcFZTTIVMdnToC-jVJELeptSLPy',
};

export const getYoutubeListenUrl = (bookId, bookName) => {
  // 1순위: In God 단일 영상
  const videoId = YOUTUBE_LISTEN[bookId];
  if (videoId) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }
  // 2순위: 공동체성경읽기 재생목록
  const playlistId = YOUTUBE_PLAYLIST[bookId];
  if (playlistId) {
    return `https://www.youtube.com/playlist?list=${playlistId}`;
  }
  // 3순위: 유튜브 검색 폴백
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(bookName + ' 전체듣기 성경낭독')}`;
};
