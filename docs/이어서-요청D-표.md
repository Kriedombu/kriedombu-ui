# 이어서 — 쓰는 앱 요청 K-26(DataTable 최소 너비 · ListDetailPage) 중단 메모

쓰는 앱 요청으로 멈춤(요청이 더 모인 뒤 한 번에 다시 시작). 이 브랜치의 중간 커밋 위에서 이어 한다. push · master 합치기 · changeset version은 하지 않았다.

## 요청 요지

표 최소 너비 기본값 760이 열 수 · 숨긴 열과 상관없이 고정이라 ListDetailPage 목록 칸(1280에서 약 590)에서 상세를 열지 않아도 표가 칸 안에서 옆으로 밀린다. hideBelow 단계(640 · 800 · 1024)는 모두 그 칸보다 넓다. 바라는 것: 목록 · 상세 안 표의 기본 최소 너비 0(칸을 따름) · 480 단계. 앱 임시 처리는 `minWidth={0}`.

## 갈래 1 — ListDetailPage 목록 칸 안 DataTable 기본 minWidth 0 (구현 · 커밋됨, 검사 덜 됨)

- 정한 API: 속성 이름 · 타입은 그대로 `minWidth?: number`. 기본을 놓인 자리가 정한다 — ListDetailPage 목록 칸(`.kui-list-detail-list`) 안은 0, 다른 자리는 760. 앱이 주면 그 값이 이긴다. 상세 칸 안 표는 바꾸지 않음(760).
- 구현 방식: **CSS**(컨텍스트 아님 — ListDetailPage는 "use client"가 없는 서버 컴포넌트라 컨텍스트 공급자를 둘 수 없고, 레포의 서피스 단계 컨텍스트(layout.css `@layer kriedombu.context`)와 같은 패턴).
  - `components/table/DataTableView.tsx`: `minWidth` 기본값 760을 없앰 · 값이 있을 때만 인라인 `style={{ minWidth }}`(인라인이 레이어 CSS보다 이김)
  - `components/styles/table.css`: `.kui-table-grid.kui-table-grid { min-width: 760px }`(components 레이어) · 파일 끝 `@layer kriedombu.context { .kui-list-detail-list .kui-table-grid.kui-table-grid { min-width: 0 } }`
  - `components/table/DataTable.tsx` JSDoc · 사용법(`_usage/table.ts` minWidth 항목 · `_usage/templates.ts` list 항목) · `docs/templates.md` ListDetailPage 줄 · `docs/명세/30-표와-목록.md` minWidth 표 줄(줄 안에 더함 — 줄 번호 그대로) · 매니페스트 다시 만듦 · `.changeset/data-table-list-detail-min-width.md`(minor) · 점검 표 `--write`
  - 「보이는 열 수로 최소 너비」는 따로 만들지 않음 — 최소 너비 0이면 table-layout auto가 보이는 열 내용으로 정한다(JSDoc · 사용법 · 명세에 한 줄).
- 데모: `app/(kui)/parts/_demos/list-detail-page.tsx` 새 섹션 `table`(열 넷 — 이름(행 머리 · 링크) · 역할 · 구역 요약 · 연결 수(숫자) · narrow 기본 list) · `?tablemin=760`은 테스트용(앱 값이 이김).
- 테스트:
  - `tests/parts/templates.mjs` 「list-detail-page 목록 칸 안 표 — 최소 너비 기본 0 …」: 1280 · 768에서 칸 내용 너비 < 760 · 표 최소 너비 0px · 칸 안(칸 포함) overflow auto · scroll이고 넘친 상자 0 · 표 너비 ≤ 칸 · `tablemin=760`이면 760px · 넘침 ≥ 1
  - `tests/parts/data-table.mjs` 「최소 너비 기본 760 — 목록 · 상세 템플릿 목록 칸 밖 표 …」: hide-1024 760px · scroll-900 640px · flush 320px(회귀 막이 — 고치기 전에도 초록)
  - 고치기 전 빨강 확인함(chromium): `1280 표 최소 너비 0: "760px" ≠ "0px"`(그때 이름 — 뒤에 용어 검사로 「최소 너비」로 바뀜). 고친 뒤 chromium 초록(2건).
  - 못 한 것: firefox · webkit · REPEAT=10 세 엔진 · data-table · list-detail-page 전체 · ListDetailPage를 쓰는 샘플 화면 · 예제 테스트 · check:judgement(ONLY=data-table,list-detail-page · copy · pack).
  - gate:fast: 0-3(typecheck · lint · format:check · check:residue) 0 · check:terms는 빨강 → `terms-rewrite --write` + 주석 한 곳 고침 뒤 0. 5단계부터(check:layers …) 못 돌림.

## 갈래 2 — hideBelow 480 단계 (손 안 댐)

- 정한 API(아직 코드 없음): `hideBelow?: 480 | 640 | 800 | 1024`(`components/table/table-types.ts`).
- 남은 일: `components/styles/table.css` 열 숨김 컨테이너 쿼리에 `@container kui (max-width: 479.98px)` · `[data-hide-below="480"]` · JS(`DataTableView.tsx` `shown` — 값 비교라 그대로 돌 것, 확인) · 개발 경고(`DataTable.tsx` — 480 ≤ listBelow(400 기본은 아님 · 640 · 800이면 경고)가 맞게 도는지) · 형 테스트 `tests/types/table.tsx` 주석의 단계 목록 · 사용법 columns 항목 · 명세 30 Column 줄 · 매니페스트 · changeset(minor) · 데모 data-table 새 섹션(479 · 480 칸 — 기존 hide-below 섹션은 그대로 두는 쪽 먼저) · 테스트(부모 479 열 빠짐 · 480 있음 · → 화살표가 숨은 셀을 건너뜀 — 기존 799 · 1024 테스트 본뜸). 고치기 전 빨강 → 고침 → 초록.

## 끝에 남은 일(두 갈래 공통)

- 세 엔진 · 새 테스트 REPEAT=10 세 엔진 · check:judgement(copy · pack — 새 섹션이 판정 표 「개수」 기대를 바꿀 수 있음) · gate:fast 33단계 모두 0.
- 갈래마다 커밋 하나가 지시였음 — 갈래 1은 이 중간 커밋 위에 남은 검사 · 고침을 이어 커밋.

## 바뀔 그림(그림 기준 · check:visual은 돌리지 않음)

- 의도된 바뀜: 예제 페이지 `/examples/list-detail-page`(목록 칸 표 — 1280 · 768에서 가로 스크롤 없이 칸을 따름) · 샘플 화면 `/screens/admin/applications`(목록 칸 표 · narrow scroll — 같은 이유).
- 새 섹션: list-detail-page `table` · (갈래 2) data-table 480 단계 섹션.
- 바뀌지 않을 것(추정): 목록 칸 밖 표 모두(기본 760이 인라인에서 CSS로 옮겼을 뿐 계산 값 같음).
- 추정: 상세 칸 안 표도 칸이 400이라 같은 이유가 있으나 요청 범위 밖이라 손대지 않음.
