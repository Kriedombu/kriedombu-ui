---
"kriedombu-ui": minor
---

상세 · 폼 틀의 옆칸이 내릴 때 자리째 따라옵니다 — `asideSticky`(결정 161 · 빈틈 G7).

- `DetailPage asideSticky` · `FormPage asideSticky`(두 열 `layout="two"`만 — 한 열 `one`은 옆칸이 본문 다음이라 받지 않습니다. tsc 오류). 따라오는 것은 옆칸 자리 하나입니다 — 옆칸 안에 판이 여럿이어도 한 덩어리로 따라옵니다(Primer PageLayout.Pane `sticky`).
- 두 열일 때만 따라옵니다 — 옆칸 320 · 256은 부모 너비 800부터, 반반(`asideWidth="half"` — 상품 상세 구매 칸)은 760부터. 위치는 헤더 아래 `--sec`(compact 24 · regular 32 · roomy 40)입니다. 한 열에서는 옆칸이 본문 아래에 놓이고 따라오지 않습니다.
- 옆칸이 쓸 수 있는 높이(`--kui-screen-h` − 헤더 − 위 틈)보다 길면 따라오지 않습니다. `--kui-screen-h`는 화면 아래 고정 막대를 이미 뺀 높이라, 막대가 따라오는 옆칸의 아래(주 버튼)를 덮지 않습니다. 헤더가 얇아지거나 막대가 생기거나 화면 높이가 바뀌면 다시 잽니다. 높이 480 아래 화면은 자바스크립트 전에도 따라오지 않습니다(WCAG C34).
- 옆칸 폭은 그대로 `256 | 320 | "half"`입니다.

**호환되지 않는 변경** — `SummaryPanel`의 `isSticky`를 걷었습니다(따라오는 길을 틀 하나로). 쓰던 곳은 tsc 오류가 납니다. 이렇게 옮깁니다.

```tsx
// 전
<FormPage aside={<SummaryPanel title="결제 금액" isSticky>…</SummaryPanel>}>
// 뒤
<FormPage asideSticky aside={<SummaryPanel title="결제 금액">…</SummaryPanel>}>
```

`Split`을 바로 써서 옆칸을 손으로 조립했다면 `DetailPage aside` · `asideSticky`로 옮깁니다. 앱이 옆칸에 손으로 `sticky` · `lg:sticky`를 걸던 우회(`top: calc(var(--kui-header-h) + 2rem)` 같은)는 걷습니다.
