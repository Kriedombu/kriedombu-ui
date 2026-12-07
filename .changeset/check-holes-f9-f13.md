---
"kriedombu-ui": patch
---

렌더 검사와 조립 린트가 0.5.0 그림 승인을 지나간 꼴을 잡습니다(빈틈 F9 · F13). 쓰는 앱에서 새로 빨강이 날 수 있습니다 — 메시지가 고칠 것과 바꿀 부품을 가리킵니다. 정말 예외인 린트 자리는 그 줄 위에 「kui-allow 규칙: 이유」(탈출 장부 `kriedombu-ui check`).

- 렌더 검사(`kriedombu-ui render` · `kriedombu-ui/testing` `checkRender` · 훅 `hook stop`) ⑨ 크기 0인 그림: 보이는 그림 틀(`Photo` — `data-slot="photo"` · 사진 관리 칸 `data-photo`)의 폭이나 높이가 1px 아래면 위반입니다. 세로 flex 판 안에서 `mx-auto max-w-…`로만 감싸면 감쌈이 내용 폭(0)으로 줄고 비율만 있는 그림 틀이 0×0이 됩니다 — 감쌈에 폭을 주거나 `Row` · `Split`의 칸에 둡니다. 보고서에 `zeroPhotos`가 생깁니다.
- 렌더 검사 ⑩ 잘린 글: 글 줄이 잘라 내는 상자(`overflow: hidden` · `clip`)에 걸쳐 일부만 보이면 위반입니다(줄의 세로 끝은 줄 높이 · 문턱 1px). 스크롤 칸 · `position: fixed` 바깥 · 화면 읽기 전용 숨김 · 말줄임(`text-overflow: ellipsis`)의 가로 접힘 · 줄 제한으로 모두 가려진 줄은 세지 않습니다. 보고서에 `clippedText`가 생깁니다.
- `no-hand-surface`가 테두리 · 그림자 없는 손 판도 잡습니다 — 둥근 모서리 + 판 바탕(`bg-surface` · `bg-surface-secondary` · `bg-surface-tertiary` · `bg-panel` · `bg-(--panel…)` · `bg-(--surface…)` · `bg-[var(--…)]`) + 여백은 `Panel`로. `rounded-full`뿐인 바탕 · 다른 역할 바탕(채움)은 그대로입니다.
- 새 규칙 `no-hand-meter`: 낮은 둥근 막대(`overflow-hidden` + `rounded-full` + `h-px` … `h-3`) 안 자식의 `style` 폭(식 · 100% 아닌 %) · `transform`(scaleX · translateX 식)으로 만든 진행 막대 → `Meter`(양 · 한도) · `ProgressBar`(일의 진행). 매니페스트 `Meter` · `ProgressBar`의 `replaces.hand`에 「막대」.
- 새 규칙 `no-hand-overlap`: `absolute` + 음수 위치(`-top-N` · `-left-N` · `-right-N` · `-bottom-N` · `-inset-N` · `-start/-end-N` · `-translate-x/y-N` · `top-[-…]`)를 준 요소가 `Photo` 또는 이름이 `Photo`로 끝나는 부품을 감싸면 → 그림은 판 안(`Panel` 안 `Row` 칸)에. 가운데 맞춤 `-translate-x/y-1/2`와 그림 없는 겹침(배지)은 잡지 않습니다.
