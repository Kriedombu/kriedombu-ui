---
"kriedombu-ui": minor
---

날짜 글의 꼴을 셋으로 닫고 날짜 + 시각 글을 더했습니다(결정 161 · 빈틈 G9). 런타임 ICU 없이 셈하므로 서버와 브라우저가 같은 글을 냅니다(결정 121).

- `dateText(value, options?)` · `dateRangeText(from, to, options?)` — `options`(`DateTextOptions`)로 꼴을 고릅니다. 숫자 「2026.10.12」(기본 · 그대로) · `style: "monthDay"` 「10월 12일」 · `style: "long"` 「2026년 10월 12일」. `weekday: true`면 요일을 괄호 앞에 붙여 「10월 12일(월)」. 월일 꼴은 `today`(기준 날)를 주면 다른 해일 때만 연도를 붙여 「2027년 1월 4일」. 숫자 꼴은 요일 · 기준 날을 받지 않습니다(형으로 막음).
- 새 함수 `dateTimeText(value, options?)` — 「2026.12.07 오전 9:05」(시각은 `timeText`와 같은 12시간). 시각이 없는 값은 날짜만.
- 고침: 글 함수가 시각이 든 ISO(「2026-12-07T00:05:00Z」 · 「…+09:00」 · 「2026-12-07T09:05」)를 빈 글로 내던 것 — 이제 모두 받습니다. 시간대가 붙은 값은 서울 시각(+09:00)으로 바꿉니다. `timeText`도 시각이 든 날짜 값을 받습니다.
- 요일 낱말 · 꼴 글은 문구 `ko.date.weekdays` · `monthDay` · `long` · `withWeekday`에 있습니다.
