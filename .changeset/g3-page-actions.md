---
"kriedombu-ui": minor
---

페이지 틀의 행동 자리 · 머리가 메뉴 버튼 · 아이콘 · 위험 · 꺼짐 · 넘침을 자료로 받습니다(결정 161 · 빈틈 G3).

- 행동 자료에 `icon`(컴포넌트 — `icon: Plus`). 틀이 글 앞에 16으로 그립니다. 어느 행동이든 받지만 한 줄에서 아이콘이 있는 행동과 없는 행동을 섞지 마십시오(Carbon Button — 개발 중 경고 · 렌더 검사 ⑦ 「행동 줄 아이콘 섞임」). 인쇄(`{ print: true }`) 그림은 줄을 따릅니다 — 다른 행동이 아이콘을 받으면 그림, 아무도 안 받으면 글만(인쇄는 `icon`을 받지 않습니다).
- 보조 자리에 이름 붙은 메뉴 `MenuAction` — `{ label, menu: MenuSection[], onAction(id, opener), icon?, isDisabled?, isPending? }`. 틀이 테두리 버튼 + 글 + 꺾쇠와 `Menu`를 그립니다(역할 변경 · 상태 변경 — 하나 고르는 묶음은 `selectionMode: "single"`). 주 자리에는 못 둡니다.
- 보조 자료에 `tone: "danger"`(테두리 + 위험 글 — 비활성화 · 삭제) · `isDisabled`(누름 · 메뉴 버튼). `PressAction.onPress`가 연 버튼을 받습니다(`(opener) => …` — 확인 창이 닫히면 포커스를 돌려줄 자리. 「더보기」로 접혔으면 그 버튼). `() => …`도 그대로 됩니다.
- 넘침은 틀이 접습니다 — 넓은 폭은 주 하나 + 보조 둘까지 버튼, 나머지는 「더보기」(글 + 꺾쇠 · 이름 붙은 메뉴는 제 섹션 · 위험은 맨 아래 섹션). 부모 너비 480 아래는 보조를 모두 「더보기」 하나로 접고 주는 남깁니다(Polaris Page rollup). 폼 틀(`FormPage`)의 [취소][저장]은 접지 않습니다. 글은 `copy.pageHead.more`.
- 제출(`type: "submit"`)은 주 자리만 받습니다 — 보조 자리(접히면 메뉴 항목이 됨)에 두던 제출은 tsc 오류입니다.
- `header.badge.icon` — 상태 배지의 뜻 있는 아이콘(`StatusBadge icon` 그대로 · 초대 대기의 편지). `header.meta` · `description`은 글 그대로 받고, 긴 이메일 · 번호는 틀이 칸 안에서 끊습니다(자르지 않음) — 머리에 `Wrap`을 넣으려고 `PageHead`를 손으로 그리던 탈출은 걷으면 됩니다.
- 앱이 `kui-allow no-page-skeleton`으로 손수 그리던 상세 머리(상태 변경 메뉴 · 삭제 · 역할 변경 · 비활성화)는 `DetailPage`의 `header` · `secondaryActions`로 옮기면 됩니다. 확인 창은 앱이 `ConfirmDialog isOpen` · `returnFocus`로 엽니다.
