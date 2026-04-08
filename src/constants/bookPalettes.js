// Stripe Press-inspired per-book color palettes
// Each book gets a rich, distinct background color for full-card immersion
// bg: deep saturated background, accent: highlight color, text: readable title color

export const BOOK_PALETTES = {
  // === 구약 - 오경 (Torah) ===
  Genesis:       { bg: '#1E1A10', accent: '#DFC78E', text: '#F5E6C8' },  // 금빛 창조
  Exodus:        { bg: '#1E100F', accent: '#D4726A', text: '#F0C4C0' },  // 붉은 출애굽
  Leviticus:     { bg: '#0E1E14', accent: '#7EB88A', text: '#C4E0CC' },  // 초록 제사
  Numbers:       { bg: '#0E161E', accent: '#7EA8C9', text: '#C0D8E8' },  // 광야의 파랑
  Deuteronomy:   { bg: '#1C180D', accent: '#CBA86A', text: '#EAD8AE' },  // 율법의 황금

  // === 역사서 ===
  Joshua:        { bg: '#1D130E', accent: '#D4956A', text: '#F0D0B4' },  // 정복의 주황
  Judges:        { bg: '#1E0D12', accent: '#C97E8B', text: '#E8BCC4' },  // 혼란의 분홍
  Ruth:          { bg: '#1E190E', accent: '#D4B86A', text: '#F0E0B4' },  // 추수의 금
  '1Samuel':     { bg: '#0E121E', accent: '#6A8ED4', text: '#B4C8F0' },  // 왕국의 남색
  '2Samuel':     { bg: '#16101E', accent: '#8B6AC9', text: '#C8B4E8' },  // 다윗의 보라
  '1Kings':      { bg: '#1E1610', accent: '#C9966A', text: '#E8D0B4' },  // 솔로몬 황금
  '2Kings':      { bg: '#1E110E', accent: '#C96A6A', text: '#E8B4B4' },  // 멸망의 붉은
  '1Chronicles': { bg: '#10161E', accent: '#6A96C9', text: '#B4D0E8' },  // 기록의 파랑
  '2Chronicles': { bg: '#16101E', accent: '#966AC9', text: '#D0B4E8' },  // 성전의 보라
  Ezra:          { bg: '#0E1E18', accent: '#6AC9A8', text: '#B4E8D8' },  // 회복의 청록
  Nehemiah:      { bg: '#1A180D', accent: '#BCA86A', text: '#DED0A8' },  // 성벽의 모래
  Esther:        { bg: '#1E0E16', accent: '#C96A96', text: '#E8B4D0' },  // 왕비의 자주

  // === 시가서 ===
  Job:           { bg: '#15130F', accent: '#A89880', text: '#D8D0C0' },  // 고난의 재
  Psalms:        { bg: '#16101E', accent: '#A87ED4', text: '#D8C4F0' },  // 찬양의 보라
  Proverbs:      { bg: '#1E1A10', accent: '#D4C06A', text: '#F0E4B4' },  // 지혜의 금
  Ecclesiastes:  { bg: '#151510', accent: '#A8A480', text: '#D8D4C0' },  // 헛됨의 세이지
  SongOfSolomon: { bg: '#1E0E10', accent: '#D46A7E', text: '#F0B4C4' },  // 사랑의 빨강

  // === 대선지서 ===
  Isaiah:        { bg: '#0E101E', accent: '#6A7ED4', text: '#B4C4F0' },  // 예언의 남색
  Jeremiah:      { bg: '#1E0F0E', accent: '#C97060', text: '#E8C0B4' },  // 눈물의 적갈
  Lamentations:  { bg: '#181010', accent: '#A87070', text: '#D8B8B8' },  // 애가의 어둔 적
  Ezekiel:       { bg: '#0E161E', accent: '#60A0C9', text: '#A8D0E8' },  // 환상의 하늘
  Daniel:        { bg: '#10101E', accent: '#7878D4', text: '#BCBCF0' },  // 묵시의 인디고

  // === 소선지서 ===
  Hosea:         { bg: '#1E1010', accent: '#CC6868', text: '#ECAEAE' },  // 사랑과 배신
  Joel:          { bg: '#0E1E10', accent: '#68C478', text: '#B0E8BC' },  // 메뚜기/회복
  Amos:          { bg: '#1E160E', accent: '#C9A060', text: '#E8D4A8' },  // 정의의 황토
  Obadiah:       { bg: '#1E120E', accent: '#CC8858', text: '#ECC8A8' },  // 에돔의 주황
  Jonah:         { bg: '#0E161E', accent: '#60B0C9', text: '#A8D8E8' },  // 바다의 파랑
  Micah:         { bg: '#16180E', accent: '#A8A868', text: '#D8D8B0' },  // 심판의 올리브
  Nahum:         { bg: '#1E0E10', accent: '#D47058', text: '#F0B8A8' },  // 심판의 주홍
  Habakkuk:      { bg: '#10161E', accent: '#6090C9', text: '#A8C8E8' },  // 신앙의 파랑
  Zephaniah:     { bg: '#16101E', accent: '#9060C9', text: '#C8A8E8' },  // 심판의 보라
  Haggai:        { bg: '#1C190E', accent: '#C4AC5C', text: '#E8D8A0' },  // 성전의 금
  Zechariah:     { bg: '#0E1E1E', accent: '#60C9C9', text: '#A8E8E8' },  // 환상의 청록
  Malachi:       { bg: '#1E160E', accent: '#C9A070', text: '#E8D4B8' },  // 마지막 경고

  // === 신약 - 복음서 ===
  Matthew:       { bg: '#1E1A10', accent: '#DFC78E', text: '#F5E6C8' },  // 왕의 금
  Mark:          { bg: '#1E110E', accent: '#D47060', text: '#F0B8A8' },  // 행동의 주홍
  Luke:          { bg: '#0E161E', accent: '#60A0D4', text: '#A8D0F0' },  // 의사의 파랑
  John:          { bg: '#16101E', accent: '#A07ED4', text: '#D4C4F0' },  // 영적 보라
  Acts:          { bg: '#1E0E10', accent: '#D46070', text: '#F0A8B4' },  // 불의 빨강

  // === 바울 서신 ===
  Romans:        { bg: '#101020', accent: '#7070D8', text: '#B8B8F4' },  // 교리의 남색
  '1Corinthians':{ bg: '#0E1E16', accent: '#60C990', text: '#A8E8C8' },  // 교회의 녹색
  '2Corinthians':{ bg: '#0E1E18', accent: '#58C4A0', text: '#A0E4D4' },  // 교회의 민트
  Galatians:     { bg: '#1E190E', accent: '#C9B060', text: '#E8D8A8' },  // 자유의 금
  Ephesians:     { bg: '#16101E', accent: '#9070C9', text: '#C8B4E8' },  // 교회의 보라
  Philippians:   { bg: '#0E161E', accent: '#6090D4', text: '#A8C8F0' },  // 기쁨의 파랑
  Colossians:    { bg: '#10161E', accent: '#70A0C9', text: '#B4D4E8' },  // 그리스도의 하늘
  '1Thessalonians': { bg: '#1E1610', accent: '#C99060', text: '#E8C8A8' },  // 재림의 호박
  '2Thessalonians': { bg: '#1E140E', accent: '#C4985C', text: '#E8D0A8' },  // 재림의 앰버
  '1Timothy':    { bg: '#0E1E16', accent: '#68C480', text: '#B0E8BC' },  // 목회의 녹색
  '2Timothy':    { bg: '#0E1C12', accent: '#60B870', text: '#A8DCBA' },  // 목회의 세이지
  Titus:         { bg: '#121C0E', accent: '#80B860', text: '#C0DCB0' },  // 목회의 연두
  Philemon:      { bg: '#1E190E', accent: '#C9B870', text: '#E8DCB8' },  // 용서의 금

  // === 일반 서신 ===
  Hebrews:       { bg: '#1E1610', accent: '#D4A060', text: '#F0D4A8' },  // 구약/신약 다리
  James:         { bg: '#18160E', accent: '#A89860', text: '#D8D0A8' },  // 실천의 올리브
  '1Peter':      { bg: '#0E121E', accent: '#6880C9', text: '#B0C0E8' },  // 순례의 파랑
  '2Peter':      { bg: '#0E141C', accent: '#7090C4', text: '#B8CCE4' },  // 소망의 파랑
  '1John':       { bg: '#16101E', accent: '#A070C9', text: '#D4B4E8' },  // 사랑의 보라
  '2John':       { bg: '#14101E', accent: '#9470C4', text: '#CCB4E4' },  // 진리의 보라
  '3John':       { bg: '#12101E', accent: '#8868C0', text: '#C4B0E0' },  // 환대의 보라
  Jude:          { bg: '#1E100E', accent: '#C97868', text: '#E8BEB0' },  // 경고의 적갈

  // === 예언 ===
  Revelation:    { bg: '#1E0E16', accent: '#D460A0', text: '#F0A8D4' },  // 묵시의 자주
};

// 책 분류별 라벨
export const BOOK_CATEGORIES = {
  Genesis: '오경', Exodus: '오경', Leviticus: '오경', Numbers: '오경', Deuteronomy: '오경',
  Joshua: '역사', Judges: '역사', Ruth: '역사',
  '1Samuel': '역사', '2Samuel': '역사', '1Kings': '역사', '2Kings': '역사',
  '1Chronicles': '역사', '2Chronicles': '역사', Ezra: '역사', Nehemiah: '역사', Esther: '역사',
  Job: '시가', Psalms: '시가', Proverbs: '시가', Ecclesiastes: '시가', SongOfSolomon: '시가',
  Isaiah: '대선지', Jeremiah: '대선지', Lamentations: '대선지', Ezekiel: '대선지', Daniel: '대선지',
  Hosea: '소선지', Joel: '소선지', Amos: '소선지', Obadiah: '소선지', Jonah: '소선지',
  Micah: '소선지', Nahum: '소선지', Habakkuk: '소선지', Zephaniah: '소선지',
  Haggai: '소선지', Zechariah: '소선지', Malachi: '소선지',
  Matthew: '복음서', Mark: '복음서', Luke: '복음서', John: '복음서',
  Acts: '역사',
  Romans: '서신', '1Corinthians': '서신', '2Corinthians': '서신', Galatians: '서신',
  Ephesians: '서신', Philippians: '서신', Colossians: '서신',
  '1Thessalonians': '서신', '2Thessalonians': '서신',
  '1Timothy': '서신', '2Timothy': '서신', Titus: '서신', Philemon: '서신',
  Hebrews: '서신', James: '서신', '1Peter': '서신', '2Peter': '서신',
  '1John': '서신', '2John': '서신', '3John': '서신', Jude: '서신',
  Revelation: '예언',
};
