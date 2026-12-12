# AGENTS.md — kriedombu-ui 화면 컴포지션(샘플 · 앱 루트의 AGENTS.md에 옮겨 둔다)

## 읽는 곳 — 설치한 버전의 패키지 안

- 컴포넌트 목차 · 그룹(@surface · @frame · @page · @templates) · 예제 페이지 목록: `node_modules/kriedombu-ui/dist/manifest/index.json`
- 컴포넌트 하나(언제 · 속성 · 컴파일한 코드 예 셋 · layer · allowedIn · mustNotContain · replaces): `node_modules/kriedombu-ui/dist/manifest/components/<이름>.json`
- 템플릿마다 예제 페이지(셸 템플릿은 앱 레이아웃 · 페이지 템플릿은 한 화면): `node_modules/kriedombu-ui/dist/examples/<slug>.tsx`
- 설치 · 루트 레이아웃: `node_modules/kriedombu-ui/docs/getting-started.md`
- 템플릿 선택(셸 템플릿 · 페이지 템플릿 · 예제 페이지): `node_modules/kriedombu-ui/docs/templates.md`
- 간격 · 카드 그리드 · 열 나눔: `node_modules/kriedombu-ui/docs/composition.md`
- 컴포지션 린트 · 컴포지션 검사 · 렌더 검사: `node_modules/kriedombu-ui/docs/checks.md`

## 끝내기 전 검사 — 모두 0

- `pnpm exec eslint .` — 컴포지션 린트(`kriedombu-ui/eslint`의 `kuiLint`를 eslint.config.mjs 끝에)
- `pnpm exec kriedombu-ui check` — 컴포넌트 오버라이드 · 억제 목록 · 글꼴 판
- `checkRender(page)` — `kriedombu-ui/testing`, Playwright 테스트에서 화면마다(위반 · 슬롯 규칙 0)
- `pnpm exec kriedombu-ui render <주소…>` — 띄운 앱의 주소마다 같은 렌더 검사
