---
"kriedombu-ui": minor
---

날짜 글에 차트 축용 짧은 꼴을 더했습니다(결정 162 · 빈틈 G19). 런타임 ICU 없이 셈합니다(결정 121).

- `dateText(value, { style: "short", today? })` — 「10.12」(숫자 꼴 「2026.10.12」에서 연도만 뺀 것). `today`(기준 날)와 다른 해이면 숫자 꼴 「2025.12.29」로 냅니다. 짧은 꼴은 요일을 받지 않습니다(형으로 막음).
- `dateRangeText(from, to, { style: "short", today })` — 툴팁 · 글 요약의 기간 「11.16 - 11.22」(하이픈). 끝마다 같은 연도 규칙을 따릅니다.
- 차트 `Bars` · `AreaChart`의 날짜 축 `label`은 짧은 꼴, 툴팁 `range`는 `dateRangeText` · `dateText`로 만드는 것을 쓰는 법에 적었습니다(부품 API는 그대로).
- 조립 린트 `no-hand-date`가 잡는 길 둘을 더했습니다: 패키지 날짜 글 자르기(`dateText(…).slice(5)` · `split` · `replace`) · ISO 글 조각 이어 붙임(`${iso.slice(5, 7)}.${iso.slice(8, 10)}`).
- 하이픈 꼴 「2026-10-12」 · 24시간 「09:00」은 내지 않습니다(결정 162 G18 — 그대로).
