// 크기 토큰의 원본 — 값은 S0에서 승인(research/s0/토큰.json)과 데모(토큰.css · 컴포넌트.css:104)에서. 여기만 고치고 `pnpm tokens:build`
// 역할: [촘촘, 보통, 넉넉](px)
export const DENSITIES = ["compact", "regular", "roomy"]
export const SIZE = {
  "c-h": [32, 40, 48],
  "c-h-sm": [28, 32, 40],
  "c-fs": [14, 16, 18],
  "c-lh": [20, 24, 26],
  "c-px": [12, 16, 24],
  "c-px-sm": [10, 12, 16],
  "c-g": [8, 12, 12],
  "i-h": [32, 40, 48],
  "i-fs": [14, 16, 16],
  "i-lh": [20, 24, 24],
  "i-px": [8, 12, 12],
  t: [20, 24, 28],
  "t-lh": [28, 30, 36],
  s: [16, 18, 20],
  "s-lh": [24, 26, 28],
  b: [14, 16, 16],
  "b-lh": [20, 24, 24],
  x: [12, 14, 14],
  "x-lh": [16, 20, 20],
  "card-p": [12, 16, 24],
  "row-h": [36, 44, 48],
  "row-py": [8, 12, 12],
  "row-px": [8, 12, 16],
  "row-fs": [14, 14, 16],
  "row-lh": [20, 20, 24],
  "ch-fs": [12, 12, 14],
  "ch-lh": [16, 16, 20],
  "ch-py": [2, 4, 4],
  "ch-px": [6, 8, 10],
  // 촘촘 8 → 12(「--kui-k 8→12로 통일」 · 2026-11-30) — S0 승인값(8)과 다름. 대조 예외는 scripts/build-tokens.mjs AFTER_S0
  k: [12, 12, 16],
  sec: [24, 32, 40],
  gut: [16, 16, 16],
  dlg: [16, 24, 32],
}
export const RADIUS = {
  base: {
    "c-r": [4, 6, 8],
    "i-r": [4, 6, 6],
    "card-r": [8, 8, 12],
    "ch-r": [3, 4, 4],
    "dlg-r": [8, 12, 12],
  },
  up: {
    "c-r": [6, 8, 12],
    "i-r": [6, 8, 8],
    "card-r": [12, 12, 16],
    "ch-r": [4, 6, 6],
    "dlg-r": [12, 16, 16],
  },
}
// 간격 단계 — 밀도와 상관없는 고정 단계. 값은 Radix Themes 3.2.1 `--space-1..9`(배율 100%) = S0에서 승인한 「간격」(research/s0/토큰.json)
//   컴포넌트 CSS의 단계 안 숫자는 이 토큰으로 쓴다(05 「사람이 정한 것」 간격 토큰 2026-11-27). 단계 밖 값은 check:token-values 허용 목록(위치마다 데모 근거)
export const SPACE = [4, 8, 12, 16, 24, 32, 40, 48, 64]
// 디스플레이 스케일 — --kui-t(Radix 5 · 6 · 7 — 밀도별)보다 큰 글. 밀도와 상관없는 고정 값
//   값은 Radix Themes 3.2.1 타이포그래피 스케일 n의 --font-size-n · --heading-line-height-n · --letter-spacing-n 그대로:
//   단계 → [크기 px, 줄 높이 px, 자간 em]. 자간은 「크기 × em」을 px로 적는다(DTCG 2025.10 dimension은 px · rem뿐 — 크기가 고정이라 같은 값)
//   7은 표시 헤더(PageHead size="display")가 kui 컨테이너 1024 아래에서 내려 쓰는 단계. 쓰는 곳은 닫혀 있다 — text.css .kui-display-*만 사용하고
//   앱은 사용하지 않는다(린트 no-raw-font-size · kriedombu-ui check 「사」)
export const DISPLAY = {
  7: [28, 36, -0.0075],
  8: [35, 40, -0.01],
  9: [60, 60, -0.025],
}
// 밀도와 상관없는 것 — 레이어는 기초-나머지 2, 너비는 기초 9, 모션은 명세의 값
export const FIXED = {
  "z-sticky": [30, "number"],
  "z-header": [40, "number"],
  "z-progress": [50, "number"],
  "page-max": [1200, "px"],
  "wide-max": [880, "px"],
  "text-max": [688, "px"],
  "form-max": [448, "px"],
  "prose-max": [640, "px"],
  // 템플릿의 한 열 너비 — 70의 판정 값: 가운데 패널 400(화면6 「최대 400」) · 폰 너비 열 480(2A) · 폼 한 열 560(화면4 · 등록r) · 목록 옆 상세 영역 400(3A)
  "focus-max": [400, "px"],
  "phone-max": [480, "px"],
  "column-max": [560, "px"],
  "panel-w": [400, "px"],
  // 57 넓은 다이얼로그(size wide) — 그림 · 움직이는 예시를 보이는 안내. Atlassian Modal large 800 · Carbon Modal lg(화면 너비 비례 — 값은 Atlassian).
  //   기본은 form-max 448 그대로. 좁은 화면은 다른 크기처럼 화면 안(다이얼로그 너비 100% · 둘레 16)
  "dialog-wide": [800, "px"],
  // 58 드로어 너비 — menu 288(데모 컴포넌트.css:292) · panel 320 → 640 위 너비에서 384(HeroUI drawer.css w-80 · sm:w-96) ·
  //   wide 640(Carbon SidePanel lg 640 · Atlassian Drawer wide 600 근처 — 표 · 긴 상세). 좁은 화면은 모두 화면 85%까지 ·
  //   59 bottom sheet 넓은 화면 최대 너비도 640(Material 3 bottom sheet max width 640dp — 가운데)
  "sheet-menu": [288, "px"],
  "sheet-panel": [320, "px"],
  "sheet-panel-up": [384, "px"],
  "sheet-wide": [640, "px"],
  // 59 bottom sheet 손잡이 줄 — HeroUI drawer 손잡이 값(h-1 · w-9) 그대로. 밀도와 상관없음
  "sheet-handle-w": [36, "px"],
  "sheet-handle-h": [4, "px"],
  "weight-title": [700, "number"],
  "weight-strong": [600, "number"],
  "weight-control": [500, "number"],
}
// 모션 — 값은 컴포넌트에 숫자로 박혀 있던 값 그대로(2026-11-30). 이름 짓는 법은 Carbon motion 토큰(duration fast-01 · fast-02 ·
//   moderate-01 · moderate-02 · slow-01 · slow-02 / easing) — 값은 Carbon과 다르다(HeroUI · 데모 · 대런에서 온 값. 150 = Carbon moderate-01과 같음).
//   반복 주기(스피너 · 스켈레톤 · 흐르는 진행 바)는 토큰이 아니라 컴포넌트 값
// 시간(ms) — DTCG duration
export const MOTION = {
  "fast-01": 100, // 버튼 바탕 · 그림자(HeroUI button 100ms) · 툴팁 따라감
  "fast-02": 120, // 링크 카드 올림 선(40:98 0.12초)
  "moderate-01": 150, // 펼침 높이 · 투명도 · 꺾쇠(HeroUI Accordion · Carbon moderate-01) · 막대 흐림 · 스위치
  "moderate-02": 200, // 헤더 얇아짐 · 사이드 내비게이션 너비 · sticky 바 접기 · 레일 점
  "slow-01": 300, // 게이지 차오름(HeroUI meter 300ms) · 단계 게이지 · 갤러리 슬라이드
  "slow-02": 420, // 차트 들어옴(대런 svg.tsx 121-136)
}
// 곡선 — DTCG cubicBezier
export const EASE = {
  out: [0, 0, 0.2, 1], // HeroUI --ease-out
  "out-quad": [0.25, 0.46, 0.45, 0.94], // HeroUI --ease-out-quad(펼침 높이)
  "out-css": [0, 0, 0.58, 1], // CSS 낱말 ease-out과 같은 값(헤더 · sticky 바 · 갤러리)
  enter: [0.2, 0.8, 0.2, 1], // 차트 들어옴(대런)
}
