---
"kriedombu-ui": patch
---

렌더 검사가 transform을 알고, 폭이 0인 크기 봉쇄 칸을 잡습니다(빈틈 F14 · F15 — 웹 D12). 기운 표지에서 난 헛경보는 사라지고, 내용 폭 감쌈 안의 판은 새로 빨강이 날 수 있습니다 — 메시지가 고칠 것을 가리킵니다.

- 렌더 검사(`kriedombu-ui render` · `kriedombu-ui/testing` `checkRender` · 훅 `hook stop`)는 잴 동안 쪽의 transform(`transform` · `translate` · `rotate` · `scale`)을 끄고 레이아웃 좌표로 잽니다(끝나면 인라인 스타일을 그대로 되돌림 · 옮김 효과 없음). 잘라 냄(⑩ 잘린 글 · ② 잘린 단추)은 자르는 상자의 좌표계에서 대고, 글과 자르는 상자 사이의 transform만 행렬로 다시 얹습니다 — 기운 표지(`-rotate-12` 감쌈 안 `Photo` 자리표시) 안 줄 제한 글은 잘림이 아니고, 기운 상자 안에서 정말 넘친 글 · 상자 안에서 밀려 나간 줄은 그대로 위반입니다. ⑨ 크기 0인 그림 · 알약 판별도 화면의 축 맞춘 상자가 아니라 레이아웃 크기로 잽니다.
- ⑨ 크기 0인 칸: 보이는 크기 봉쇄 칸(`container-type`이 `inline-size` · `size` — `Panel` 등 부모 너비로 접는 컴포넌트의 뿌리)에 글이나 자식이 있는데 내용 폭(`size`면 높이도)이 1px 아래면 위반입니다. 크기 봉쇄는 제 내용으로 폭을 정하지 않아 `self-start` · `items-start` · `w-fit` 감쌈 안에서 폭이 0이 됩니다 — 감쌈을 늘이거나 `Row` · `Split`의 칸에 둡니다. 보고서에 `zeroBoxes`가 생깁니다. `Panel` 쓰는 법 · README 6절에 같은 주의를 적었습니다.
