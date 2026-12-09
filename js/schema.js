/*
 * 활동지 칸 정의. 원본 docx 양식(5쪽)과 같은 순서·문구입니다.
 * boxMm : 활동지에서 칸 높이(mm) / rows : 입력창 줄 수
 */
window.FIELDS = {
  career:     { label: "0. 나의 관심 분야와 진로", boxMm: 22, rows: 3,
                hint: "관심 분야, 희망 학과나 직업을 적으세요. 아직 고민 중이라면 마음이 가는 지구과학 현상을 적어도 좋습니다." },
  bookTitle:  { label: "도서명" },
  bookAuthor: { label: "저자" },
  publisher:  { label: "출판사" },
  readRange:  { label: "읽은 범위" },
  unit:       { label: "2. 관련 단원과 교과 내용", boxMm: 41, rows: 5,
                hint: "단원명과 핵심 개념을 적고, 책 속 어떤 현상이나 사례와 연결되는지 설명하세요." },
  reason:     { label: "3. 이 책을 선정한 이유", boxMm: 79, rows: 8,
                hint: "수업에서 궁금했던 점은 무엇이며, 이 책에서 어떤 답을 기대했나요?" },
  summary:    { label: "4. 책의 주요 내용", boxMm: 104, rows: 10,
                hint: "이 책이 주로 다루는 질문은 무엇인가요? 저자의 설명과 사례를 연결해, 책을 읽지 않은 친구에게 소개하듯 자신의 말로 정리하세요." },
  memorable:  { label: "기억에 남은 내용", boxMm: 83, rows: 8,
                hint: "기억에 남는 설명이나 장면이 있는 쪽수 또는 장을 적으세요. 그 내용이 왜 인상 깊었나요?" },
  curiosity:  { label: "5. 책을 읽고 더 알아보고 싶은 점", boxMm: 112, rows: 10,
                hint: "어떤 대목에서 새로운 궁금증이 생겼나요? 그 대목과 떠오른 질문을 함께 적으세요." },
  question:   { label: "내가 탐구할 질문", boxMm: 86, rows: 2 },
  inquiry:    { label: "6. 탐구한 내용", boxMm: 226, rows: 16 },
  conclusion: { label: "7. 탐구 결론", boxMm: 99, rows: 9 },
  reflection: { label: "8. 탐구를 통해 느낀 점", boxMm: 106, rows: 9 },
};

// 쪽 구성
window.PAGES = [
  { color: "#225450", num: "01", title: "책과 교과 연결하기",  items: ["nameLine", "career", "book", "unit", "reason"] },
  { color: "#305872", num: "02", title: "내 말로 읽기",        items: ["summary", "memorable"] },
  { color: "#564968", num: "03", title: "탐구 질문 설계하기",  items: ["curiosity", "questionBox"] },
  { color: "#745848", num: "04", title: "후속 탐구 기록",      items: ["inquiry"] },
  { color: "#225450", num: "05", title: "탐구 돌아보기",       items: ["conclusion", "reflection"] },
];

/*
 * 입력 화면의 질문 순서.
 * ask: 학생에게 보이는 질문(활동지 문구) / ph: 입력창 안내 문구
 * 활동지에 안내 문구가 없는 6~8번은 쓰기 쉽도록 질문을 덧붙였습니다.
 */
window.WIZARD = [
  { keys: ["career"], title: "0. 나의 관심 분야와 진로", ask: window.FIELDS.career.hint,
    ph: { career: "예) 기상예보관이 되어 대기과학과에 진학하고 싶다." } },
  { keys: ["bookTitle", "bookAuthor", "publisher", "readRange"], title: "1. 선정한 도서", ask: "읽은 책의 정보를 적으세요.", book: true,
    ph: { bookTitle: "책 제목", bookAuthor: "지은이", publisher: "출판사", readRange: "예) 1~5장, 전체" } },
  { keys: ["unit"], title: "2. 관련 단원과 교과 내용", ask: window.FIELDS.unit.hint,
    ph: { unit: "단원명과 핵심 개념 → 책 속 현상·사례와 어떻게 연결되는지" } },
  { keys: ["reason"], title: "3. 이 책을 선정한 이유", ask: window.FIELDS.reason.hint,
    ph: { reason: "수업에서 궁금했던 점 → 이 책에서 기대한 답" } },
  { keys: ["summary"], title: "4. 책의 주요 내용", ask: window.FIELDS.summary.hint,
    ph: {} },
  { keys: ["memorable"], title: "기억에 남은 내용", ask: window.FIELDS.memorable.hint,
    ph: { memorable: "예) 2장(72쪽)의 ○○ 설명이 인상 깊었다. 왜냐하면 …" } },
  { keys: ["curiosity"], title: "5. 책을 읽고 더 알아보고 싶은 점", ask: window.FIELDS.curiosity.hint,
    ph: { curiosity: "궁금증이 생긴 대목 → 떠오른 질문" } },
  { keys: ["question"], title: "내가 탐구할 질문",
    ask: "책을 읽고 생긴 궁금증 중 직접 탐구할 질문을 한 문장으로 적으세요.",
    ph: {} },
  { keys: ["inquiry"], title: "6. 탐구한 내용",
    ask: "탐구 질문에 답하기 위해 무엇을 조사했나요? 찾은 자료, 알게 된 원리, 자료를 보고 해석한 내용을 적으세요.",
    ph: {} },
  { keys: ["conclusion"], title: "7. 탐구 결론",
    ask: "탐구 질문에 대한 나의 답은 무엇인가요? 그렇게 판단한 근거와 탐구의 한계도 적어 보세요.",
    ph: { conclusion: "탐구 내용을 3~4문장 정도로 요약" } },
  { keys: ["reflection"], title: "8. 탐구를 통해 느낀 점",
    ask: "탐구 전과 후에 생각이 어떻게 달라졌나요? 진로와 어떻게 연결되며, 새로 생긴 질문은 무엇인가요?",
    ph: {} },
];
