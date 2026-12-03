---
"kriedombu-ui": minor
---

에이전트 지식을 계약에서 만들어 패키지에 싣습니다(D10 ⑤).

- `dist/manifest/` — 컴포넌트마다 매니페스트 `components/<이름>.json`(언제 쓰는지 · 속성 · 컴파일한 코드 토막 셋 · `layer` · `allowedIn` · `mustNotContain` · `replaces`)과 목차 `index.json`(무리 · 층 · 황금 페이지). 꼴은 Storybook 컴포넌트 매니페스트 + react-docgen 속성 꼴 + 조립 필드입니다. 계약 · 조립 필드(린트 · 렌더 검사와 같은 자료)에서 만들며 손으로 고치지 않습니다.
- `dist/golden/<slug>.tsx` — 템플릿 10마다 황금 페이지(셸 틀은 앱 레이아웃 꼴 · 페이지 틀은 화면 한 장). 패키지 이름으로만 부르므로 앱에 그대로 옮겨 쓸 수 있습니다.
- `dist/manifest/AGENTS.md` — 앱 루트 AGENTS.md 샘플(읽을 경로와 끝내기 전 검사 명령만). README 16절이 가리킵니다.
- `Tooltip`: 초점으로 미뤄 둔 열기를 닫힘(초점 떠남 · Esc · 누름)이 지웁니다 — Esc로 닫은 뒤 풍선이 다시 뜨던 결함을 고쳤습니다. 뜨기 전에 누른 Esc도 열기를 지웁니다. 모양 · API는 그대로입니다.

API는 더하기만 했습니다.
