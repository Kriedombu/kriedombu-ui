---
"kriedombu-ui": minor
---

조립 검사를 쓰는 앱으로 내보냅니다(D10 ② · 결정 121).

- `kriedombu-ui/eslint` — flat config `kuiLint`(앱 `eslint.config.mjs` 끝에 `...kuiLint`)와 플러그인 `kuiPlugin`. 규칙 여덟: `no-heroui-import`(HeroUI를 바로 부르지 않음 — 메시지에 대신 쓸 kui 이름) · `no-restyle`(kui 컴포넌트에 className · style) · `no-raw-colors`(테마 역할 밖 색) · `no-arbitrary-width`(임의 폭) · `no-raw-font-size`(날 글 크기 — PageHead · SectionHead · Prose · `--kui-t/s/b/x`) · `no-hand-surface`(손으로 만든 카드 · 칩) · `no-suppression`(억제 주석) · `no-runtime-date-format`(런타임 ICU 날짜 · 시각 글 — dateText · timeText). eslint-disable는 효과가 없고(noInlineConfig), 꼭 넘길 자리는 「kui-allow 규칙: 이유」 하나로 적습니다.
- `kriedombu-ui/testing` — `checkRender(page, options)`: 그려진 페이지에서 표면 안 표면 0 · 주 동작(primary) 한 자리에 2개까지(열린 대화 창은 따로) · 표면 모서리 값 한 가지 · Pretendard를 불러왔고 body 첫 글꼴인가. Playwright의 Page · Frame을 그대로 받습니다.
- `kriedombu-ui/claude-settings.json` — Claude Code 훅 샘플(편집 뒤 린트 · 끝낼 때 검사).
- bin 명령 셋: `kriedombu-ui check [폴더…]`(컴포넌트 덮기 · 탈출 장부 · Pretendard 버전) · `kriedombu-ui render <주소…>` · `kriedombu-ui hook lint | stop`.
- 피어 의존성에 `pretendard` 1.3.9를 더했습니다 — 앱이 글꼴 파일을 `next/font/local`로 싣습니다(README 5). 이미 적은 앱은 그대로입니다.

API는 더하기만 했습니다.
