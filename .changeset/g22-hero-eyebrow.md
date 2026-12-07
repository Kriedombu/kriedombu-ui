---
"kriedombu-ui": minor
---

첫 화면 띠(`OverviewPage hero`)에 제목 위 짧은 분류 글 자리가 생겼습니다 — `hero.eyebrow`(결정 162 · 빈틈 G22).

- 글만 받습니다(`eyebrow?: string` — 요소 · 알약 · 아이콘은 tsc 오류). 틀이 제목(h1) 밖 바로 위에 그리고, 페이지 제목은 핵심 문장 그대로입니다.
- 모양은 큰 알림(`Banner`)의 표지 글과 같습니다 — `--kui-x` 흐린 색 · 제목과 사이 4. 20자 안쪽으로 씁니다.

옮기는 법 — 설명 글 앞에 분류를 붙이던 첫 화면:

```tsx
// 전
hero={{ title: "…", text: "자리표시 — 보조 설명 문장." }}
// 뒤
hero={{ eyebrow: "자리표시", title: "…", text: "보조 설명 문장." }}
```
