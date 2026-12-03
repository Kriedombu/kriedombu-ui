---
"kriedombu-ui": minor
---

배치 컴포넌트를 「간격은 부모가 쥔다」로 마감합니다(D10 ③).

- 간격 열거형 하나 `LayoutGap` — `none` 0 · `tight` 8 · `item` --kui-k · `card` --kui-card-p · `section` --kui-sec. `Stack gap`(none · tight를 더함) · `Row gap`(none · card · section을 더함) · `Columns gap`(새 prop — 없으면 kind의 값)이 같은 값을 받습니다. `StackGap`은 `LayoutGap`과 같은 타입으로 남습니다.
- 접힘 문턱 `CollapseBelow`(480 · 560 · 640 · 760 · 800 — 화면이 아니라 부모 너비) — `Row collapseBelow`(새 prop — 좁으면 세로로 쌓고 꽉 채움 · 없으면 접지 않음) · `Columns collapseBelow`(새 prop — 없으면 kind의 640 · 560 · 760 그대로).
- 표면 안에 놓인 판(Panel 계열) · 알림 · 빈 화면 · 오류 덩어리는 스스로 평평해집니다(테두리 · 그림자 없음 · 바탕과 여백은 그대로). 새 캐스케이드 레이어 `kriedombu.context`를 `layers.css`에 더했습니다(앱은 그대로 `kriedombu-ui/layers.css`를 맨 앞에 부르면 됩니다).
- 컴포넌트는 바깥 여백을 내지 않습니다 — `AlertActions` · `AlertList`의 위 사이 8은 이제 `Alert`(부모)가 줍니다. `Alert` 밖에 따로 둔 경우는 위 여백이 없어집니다(배치 컴포넌트 gap으로 주세요).

API는 더하기만 했습니다.
