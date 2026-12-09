# 지구과학 독서 연계 탐구 활동지

고2 지구과학 「독서 연계 심화 탐구」 활동지(5쪽)를 웹에서 작성하는 프로그램입니다.
학생이 활동지 질문에 차례로 자신의 탐구 내용을 쓰면 **원본 양식의 칸에 그대로 채워지고**, **PDF로 저장**할 수 있습니다.

- 설치 없이 브라우저에서 실행 (GitHub Pages로 배포)
- AI 기능 없음 · 외부 서버 없음 — 작성 내용은 학생 브라우저에만 자동 저장
- 칸보다 글이 길면 글자 크기가 자동으로 작아지고, 그래도 넘치면 빨간색 경고
- 스마트폰·태블릿에서도 작성 가능

## 1. GitHub Pages로 배포하기 (선생님)

1. GitHub에서 새 저장소(Repository)를 만듭니다. 예: `earthsci-reading` (Public)
2. 이 폴더의 파일 전체를 저장소에 올립니다.
   - 웹에서: 저장소 화면 → **Add file → Upload files** → 폴더 안의 파일·폴더를 모두 끌어다 놓기 → **Commit changes**
3. 저장소 **Settings → Pages** 에서 Source: **Deploy from a branch**, Branch: **main** / **/(root)** → **Save**
4. 1~2분 뒤 `https://내아이디.github.io/earthsci-reading/` 주소가 생깁니다. 이 주소를 학생들에게 안내하세요.

> `index.html`을 더블클릭해 컴퓨터에서 바로 열어도 동작합니다(미리 확인용).

## 2. 학생 사용 순서

1. **학생 정보**(반·번호·이름) 입력
2. **활동지 쓰기** — 질문 1~11에 답을 씁니다.
   - **한 문항씩**: [다음 →]으로 넘기며 쓰기 / **전체 보기**: 모든 질문을 한 화면에
   - 숫자 버튼으로 바로 이동, 쓴 질문은 초록색
   - 오른쪽 활동지의 칸을 누르면 그 질문으로 이동
   - 각 입력창 아래 막대로 칸이 얼마나 찼는지 확인 (주황색: 글자가 작아짐, 빨간색: 넘침)
   - 「탐구한 내용」에서 줄 앞에 ① ② ③을 쓰면 활동지에서 소제목처럼 굵게 표시
3. 오른쪽 위 **PDF 다운로드** (파일명: `지구과학 독서 탐구(20304 가나다).pdf` — 학번은 2학년 + 반 2자리 + 번호 2자리로 자동 생성)
   - 글자를 선택할 수 있는 PDF가 필요하면 **인쇄 → 대상: PDF로 저장** (여백 없음, 배경 그래픽 켜기)
4. 다른 컴퓨터에서 이어 쓰려면 **작업 저장**(.json) → 다음에 **불러오기**

## 3. 고치고 싶을 때

| 바꿀 것 | 파일 |
|---|---|
| 머리글·바닥글 문구 | `js/config.js` |
| 칸 제목·안내 문구·칸 높이, 입력 화면의 질문과 안내 문구(`WIZARD`) | `js/schema.js` |
| 디자인 | `css/style.css` |

## 폴더 구성

```
index.html             화면
css/style.css          디자인(활동지 A4 양식 포함)
js/config.js           머리글·바닥글 문구
js/schema.js           활동지 칸과 질문 정의
js/app.js              입력 · 칸 맞춤 · 자동 저장 · PDF 저장
js/header-images.js    활동지 머리글 그림
vendor/                html2canvas, jsPDF, Pretendard 글꼴
```

## 사용한 오픈소스

- [html2canvas](https://html2canvas.hertzen.com/) (MIT), [jsPDF](https://github.com/parallax/jsPDF) (MIT)
- [Pretendard](https://github.com/orioncactus/pretendard) 글꼴 (SIL Open Font License 1.1)
