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
