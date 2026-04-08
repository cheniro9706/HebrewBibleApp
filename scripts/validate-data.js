const fs = require('fs');
const path = require('path');

const PASSES = 10;
let totalIssues = 0;

for (let pass = 1; pass <= PASSES; pass++) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`검증 ${pass}/${PASSES}차`);
  console.log('='.repeat(60));

  let issues = 0;

  // =====================================================
  // 1. 한국어 성경 검증
  // =====================================================
  console.log('\n--- 1. 한국어 성경 텍스트 검증 ---');
  const ko = JSON.parse(fs.readFileSync('src/data/bible-ko.json', 'utf8'));
  const koBooks = Object.keys(ko);
  console.log(`  총 ${koBooks.length}권`);

  // 1a. 한자 포함 여부
  const hanjaRegex = /[\u4E00-\u9FFF\u3400-\u4DBF]/;
  const hanjaFound = [];
  for (const bookId of koBooks) {
    for (const [ch, verses] of Object.entries(ko[bookId])) {
      for (const [v, text] of Object.entries(verses)) {
        if (hanjaRegex.test(text)) {
          hanjaFound.push({ bookId, ch, v, sample: text.substring(0, 60) });
        }
      }
    }
  }
  if (hanjaFound.length > 0) {
    console.log(`  [문제] 한자가 포함된 절: ${hanjaFound.length}개`);
    hanjaFound.slice(0, 5).forEach(h =>
      console.log(`    ${h.bookId} ${h.ch}:${h.v} → "${h.sample}..."`)
    );
    issues += hanjaFound.length;
  } else {
    console.log(`  [OK] 한자 없음`);
  }

  // 1b. HTML 엔티티 / 특수문자
  const htmlEntityRegex = /&#x[0-9a-fA-F]+;|&[a-z]+;/;
  const specialCharRegex = /[!?`']/;
  const htmlFound = [];
  const specialFound = [];
  for (const bookId of koBooks) {
    for (const [ch, verses] of Object.entries(ko[bookId])) {
      for (const [v, text] of Object.entries(verses)) {
        if (htmlEntityRegex.test(text)) {
          htmlFound.push({ bookId, ch, v, sample: text.substring(0, 60) });
        }
        // 문장 끝 ! 나 ? 가 아닌, 불필요한 특수문자
        if (/`|&#/.test(text)) {
          specialFound.push({ bookId, ch, v, sample: text.substring(0, 60) });
        }
      }
    }
  }
  if (htmlFound.length > 0) {
    console.log(`  [문제] HTML 엔티티 포함: ${htmlFound.length}개`);
    htmlFound.slice(0, 3).forEach(h =>
      console.log(`    ${h.bookId} ${h.ch}:${h.v} → "${h.sample}..."`)
    );
    issues += htmlFound.length;
  } else {
    console.log(`  [OK] HTML 엔티티 없음`);
  }

  if (specialFound.length > 0) {
    console.log(`  [문제] 백틱/HTML 코드 포함: ${specialFound.length}개`);
    specialFound.slice(0, 3).forEach(h =>
      console.log(`    ${h.bookId} ${h.ch}:${h.v} → "${h.sample}..."`)
    );
    issues += specialFound.length;
  }

  // 1c. 빈 절 확인
  let emptyVerses = 0;
  for (const bookId of koBooks) {
    for (const [ch, verses] of Object.entries(ko[bookId])) {
      for (const [v, text] of Object.entries(verses)) {
        if (!text || text.trim() === '') emptyVerses++;
      }
    }
  }
  if (emptyVerses > 0) {
    console.log(`  [문제] 빈 절: ${emptyVerses}개`);
    issues += emptyVerses;
  } else {
    console.log(`  [OK] 빈 절 없음`);
  }

  // =====================================================
  // 2. 인터리니어 데이터 검증
  // =====================================================
  console.log('\n--- 2. 인터리니어 데이터 검증 ---');
  const intDir = 'src/data/interlinear';
  const intFiles = fs.readdirSync(intDir).filter(f => f.endsWith('.json'));
  console.log(`  총 ${intFiles.length}권`);

  let totalWords = 0;
  let emptyMeanings = 0;
  let englishMeanings = 0;
  let emptyStrongs = 0;
  let koreanMeanings = 0;

  const englishRegex = /^[a-zA-Z\s\-(),.'!?;:]+$/;
  const koreanRegex = /[가-힣]/;

  for (const file of intFiles) {
    const data = JSON.parse(fs.readFileSync(path.join(intDir, file), 'utf8'));
    for (const chapter of Object.values(data)) {
      for (const verse of Object.values(chapter)) {
        if (!Array.isArray(verse)) continue;
        for (const word of verse) {
          totalWords++;
          if (!word.meaning || word.meaning.trim() === '') {
            emptyMeanings++;
          } else if (koreanRegex.test(word.meaning)) {
            koreanMeanings++;
          } else if (englishRegex.test(word.meaning)) {
            englishMeanings++;
          }
          if (!word.strongs || word.strongs === '') {
            emptyStrongs++;
          }
        }
      }
    }
  }

  console.log(`  총 단어: ${totalWords.toLocaleString()}개`);
  console.log(`  한국어 뜻: ${koreanMeanings.toLocaleString()}개 (${(koreanMeanings/totalWords*100).toFixed(1)}%)`);
  console.log(`  영어 뜻: ${englishMeanings.toLocaleString()}개 (${(englishMeanings/totalWords*100).toFixed(1)}%)`);
  console.log(`  빈 뜻: ${emptyMeanings.toLocaleString()}개 (${(emptyMeanings/totalWords*100).toFixed(1)}%)`);
  console.log(`  빈 Strong's: ${emptyStrongs.toLocaleString()}개`);

  if (englishMeanings > 0) {
    console.log(`  [주의] 아직 영어인 뜻 ${englishMeanings.toLocaleString()}개 수정 필요`);
    issues += englishMeanings;
  }
  if (emptyMeanings > 0) {
    console.log(`  [주의] 빈 뜻 ${emptyMeanings.toLocaleString()}개`);
  }

  // =====================================================
  // 3. 한국어-인터리니어 장/절 매칭 검증
  // =====================================================
  console.log('\n--- 3. 한국어↔인터리니어 매칭 검증 ---');
  let mismatchChapters = 0;
  let mismatchVerses = 0;
  for (const file of intFiles) {
    const bookId = file.replace('.json', '');
    if (!ko[bookId]) {
      console.log(`  [문제] 인터리니어에 있지만 한국어에 없음: ${bookId}`);
      issues++;
      continue;
    }
    const intData = JSON.parse(fs.readFileSync(path.join(intDir, file), 'utf8'));
    const koBook = ko[bookId];
    for (const ch of Object.keys(intData)) {
      if (!koBook[ch]) {
        mismatchChapters++;
      }
    }
  }
  if (mismatchChapters > 0) {
    console.log(`  [문제] 장 불일치: ${mismatchChapters}개`);
    issues += mismatchChapters;
  } else {
    console.log(`  [OK] 한국어↔인터리니어 장 매칭 정상`);
  }

  // =====================================================
  // 4. 괄호 안 한자 패턴 수집 (정리 필요)
  // =====================================================
  if (pass === 1) {
    console.log('\n--- 4. 한자 괄호 패턴 수집 ---');
    const hanjaPatterns = new Set();
    for (const bookId of koBooks) {
      for (const [ch, verses] of Object.entries(ko[bookId])) {
        for (const [v, text] of Object.entries(verses)) {
          const matches = text.match(/\([^\)]*[\u4E00-\u9FFF][^\)]*\)/g);
          if (matches) {
            matches.forEach(m => hanjaPatterns.add(m));
          }
        }
      }
    }
    console.log(`  한자 괄호 패턴 종류: ${hanjaPatterns.size}개`);
    [...hanjaPatterns].slice(0, 20).forEach(p => console.log(`    ${p}`));
  }

  console.log(`\n  >>> ${pass}차 검증 완료: 문제 ${issues}개`);
  totalIssues = issues;
}

console.log(`\n${'='.repeat(60)}`);
console.log(`검증 완료! 총 수정 필요 항목: ${totalIssues}개`);
console.log('='.repeat(60));
