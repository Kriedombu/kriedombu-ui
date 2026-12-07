---
"kriedombu-ui": minor
---

숫자 타일 `StatTiles`의 칸이 짧은 글 값(등급 · 상태)도 받습니다(결정 161 · 빈틈 G8).

- `StatTile.value`가 `number | string | null`입니다. 글 값(「플러스」 · 「정상」)은 숫자와 같은 값 자리(`--kui-t` 700 · 본문색)에 그리고, 고정폭 숫자는 숫자 칸에만 겁니다(Ant Design Statistic `value: string | number`).
- 글 값에는 단위 · 「전체의 n%」 · `formatValue`가 붙지 않습니다. 글 값 칸에 `unit`을 주면 타입 오류입니다 — 「기한 없음」 같은 꼬리 글은 `hint`로 넣습니다.
- 긴 글 값은 낱말 사이에서 줄바꿈하고 자르지 않습니다. 빈 글은 「—」입니다. 글 값은 낱말 하나 둘로 씁니다(문장은 `DetailList`).
- 숫자 줄 밖 `Panel` 제목에 등급을 넣던 화면은 그 칸을 숫자 줄 안 한 칸으로 옮길 수 있습니다(`{ id: "tier", label: "등급", value: "플러스", hint: "기한 없음" }`).
