// 한국어 성경 텍스트 정리: 한자 괄호 제거, HTML 엔티티 변환, 백틱 제거
const fs = require('fs');
const path = require('path');

const koPath = path.join(__dirname, '..', 'src', 'data', 'bible-ko.json');
const ko = JSON.parse(fs.readFileSync(koPath, 'utf8'));

let fixedHanja = 0;
let fixedHtml = 0;
let fixedBacktick = 0;
let fixedExcl = 0;

for (const bookId of Object.keys(ko)) {
  for (const [ch, verses] of Object.entries(ko[bookId])) {
    for (const [v, text] of Object.entries(verses)) {
      let fixed = text;

      // 1. 한자 괄호 제거: (神) → 제거, (放縱) → 제거
      const beforeHanja = fixed;
      fixed = fixed.replace(/\([^\)]*[\u4E00-\u9FFF\u3400-\u4DBF][^\)]*\)/g, '');
      if (fixed !== beforeHanja) fixedHanja++;

      // 2. HTML 엔티티 변환
      const beforeHtml = fixed;
      fixed = fixed.replace(/&#x27;/g, "'");
      fixed = fixed.replace(/&#x22;/g, '"');
      fixed = fixed.replace(/&amp;/g, '&');
      fixed = fixed.replace(/&lt;/g, '<');
      fixed = fixed.replace(/&gt;/g, '>');
      fixed = fixed.replace(/&quot;/g, '"');
      fixed = fixed.replace(/&#\w+;/g, ''); // 나머지 HTML 엔티티 제거
      if (fixed !== beforeHtml) fixedHtml++;

      // 3. 백틱 제거 → 작은따옴표로
      const beforeBt = fixed;
      fixed = fixed.replace(/`/g, "'");
      if (fixed !== beforeBt) fixedBacktick++;

      // 4. 문장 끝 불필요한 " !" 제거 (느낌표 앞 공백)
      const beforeExcl = fixed;
      fixed = fixed.replace(/\s+!/g, '!');
      // 문장 끝에만 있는 단독 ! 는 유지하되, 의미없는 마커 ! 는 정리
      // 원본 데이터에서 마커로 쓰인 ! 제거 (문장 끝 공백+! 패턴)
      fixed = fixed.replace(/\s*!$/g, '');
      if (fixed !== beforeExcl) fixedExcl++;

      // 5. 연속 공백 정리
      fixed = fixed.replace(/\s{2,}/g, ' ').trim();

      ko[bookId][ch][v] = fixed;
    }
  }
}

fs.writeFileSync(koPath, JSON.stringify(ko));
console.log(`한자 괄호 제거: ${fixedHanja}절`);
console.log(`HTML 엔티티 변환: ${fixedHtml}절`);
console.log(`백틱 변환: ${fixedBacktick}절`);
console.log(`느낌표 정리: ${fixedExcl}절`);
console.log('Done!');
