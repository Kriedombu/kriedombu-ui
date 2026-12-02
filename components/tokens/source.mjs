// 크기 토큰의 원본 — 값은 S0에서 승인(research/s0/토큰.json)과 견본(토큰.css · 부품.css:104)에서. 여기만 고치고 `pnpm tokens:build`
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
  // 촘촘 8 → 12: W2 판정 9(docs/W2-판정.md:19 「--kui-k 8→12로 통일」 · 2026-11-30) — S0 승인값(8)과 다름. 대조 예외는 scripts/build-tokens.mjs AFTER_S0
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
//   부품 CSS의 단계 안 숫자는 이 토큰으로 쓴다(05 「사람이 정한 것」 간격 토큰 2026-11-27). 단계 밖 값은 check:token-values 허용 목록(자리마다 견본 근거)
export const SPACE = [4, 8, 12, 16, 24, 32, 40, 48, 64]
// 밀도와 상관없는 것 — 층은 기초-나머지 2, 폭은 기초 9, 움직임은 명세의 값
export const FIXED = {
  "z-sticky": [30, "number"],
  "z-header": [40, "number"],
  "z-progress": [50, "number"],
  "page-max": [1200, "px"],
  "wide-max": [880, "px"],
  "text-max": [688, "px"],
  "form-max": [448, "px"],
  "prose-max": [640, "px"],
  "weight-title": [700, "number"],
  "weight-strong": [600, "number"],
  "weight-control": [500, "number"],
}
// 움직임 — 값은 부품에 숫자로 박혀 있던 값 그대로(W2 D2 51 · 2026-11-30). 이름 짓는 법은 Carbon motion 토큰(duration fast-01 · fast-02 ·
//   moderate-01 · moderate-02 · slow-01 · slow-02 / easing) — 값은 Carbon과 다르다(HeroUI · 견본 · 대런에서 온 값. 150 = Carbon moderate-01과 같음).
//   반복 주기(도는 표시 · 뼈대 · 흐르는 막대)는 토큰이 아니라 부품 값(docs/권고-기록.md D2)
// 시간(ms) — DTCG duration
export const MOTION = {
  "fast-01": 100, // 단추 바탕 · 그림자(HeroUI button 100ms) · 툴팁 따라감
  "fast-02": 120, // 링크 카드 올림 선(40:98 0.12초)
  "moderate-01": 150, // 펼침 높이 · 투명도 · 꺾쇠(HeroUI Accordion · Carbon moderate-01) · 막대 흐림 · 스위치
  "moderate-02": 200, // 머리글 얇아짐 · 옆 메뉴 폭 · 붙은 막대 접기 · 레일 점
  "slow-01": 300, // 게이지 차오름(HeroUI meter 300ms) · 단계 게이지 · 갤러리 넘김
  "slow-02": 420, // 차트 들어옴(대런 svg.tsx 121-136)
}
// 곡선 — DTCG cubicBezier
export const EASE = {
  out: [0, 0, 0.2, 1], // HeroUI --ease-out
  "out-quad": [0.25, 0.46, 0.45, 0.94], // HeroUI --ease-out-quad(펼침 높이)
  "out-css": [0, 0, 0.58, 1], // CSS 낱말 ease-out과 같은 값(머리글 · 붙은 막대 · 갤러리)
  enter: [0.2, 0.8, 0.2, 1], // 차트 들어옴(대런)
}
// 색 자리표시(89 Photo placeholder="tone" · D9 결정 115) — 색 여섯은 Carbon for IBM Products UserAvatar의 순서(cyan · gray · green ·
//   magenta · purple · teal), 값은 그 색(Carbon 60)과 색상각이 가장 가까운 Radix Themes 척도(blue 1.2° · gray · grass 6.9° ·
//   crimson 2.0° · purple 8.2° · teal 5.0° — Carbon cyan-60 #0072c3은 Radix cyan이 아니라 blue에 가깝다).
//   칸은 Radix Avatar soft 꼴(바탕 3단 · 글 — 높은 대비 12단). 라이트 · 다크 값은 components/theme/radix-scales.json에서 뽑고
//   CSS는 light-dark()로 쓴다(테마 · Scope · 인쇄가 정한 color-scheme을 따른다). 단 수 · 해시는 components/photo/tone.ts
export const TONES = ["blue", "gray", "grass", "crimson", "purple", "teal"]
export const TONE_STEP = { bg: 3, fg: 12 }
