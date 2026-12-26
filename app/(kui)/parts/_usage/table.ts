// 사용법 — 표와 목록(39-46 · 115 · 117 · 화면2r · 매출r · 통계r) · 원문 docs/명세/30-표와-목록.md
import type { Usage } from "../usage.ts"

export const TABLE: Record<string, Usage> = {
  "data-table": {
    when: "같은 형식의 행이 여럿이고 열로 견줄 때 — 좁으면 리스트나 가로 스크롤로 변함",
    avoid:
      "이름과 값 읽기는 DetailList · 열이 하나면 List · 셀에서 바로 고치면 EditableTable · 두 값 대조는 ValueCompare",
    props: [
      {
        name: "columns",
        of: "DataTable",
        note: "열 정의 — { id, label, cell(row) }. hideBelow(480 · 640 · 800 · 1024 — 480은 목록 · 상세 템플릿 목록 칸 같은 좁은 칸용)는 표의 부모 너비가 그 값 아래면 그 열을 뺌(덜 중요한 열 — 숨긴 값은 상세에도 있을 것 · 행 머리 열 · 고정 열은 안 됨)",
      },
      {
        name: "rows",
        of: "DataTable",
        note: "행 데이터 — 불러오는 동안은 isLoading(이름 · 읽는 글은 「label — 불러오는 중」, 앱 글은 loadingLabel). 큰 표는 virtualize(보이는 행 + 앞뒤 여유 overscan 기본 10만 그림 · 행은 그대로 표의 행 · 키보드는 그리지 않은 행으로 넘어감 · 스크린 리더 읽기 모드와 브라우저 찾기는 그린 행만 봄 — 큰 표에서만 · 앱의 검색 · 거름과 함께)",
      },
      {
        name: "sortHref",
        of: "DataTable",
        note: "열 헤더 정렬을 주소로(링크)",
      },
      { name: "rowMenu", of: "DataTable", note: "행 끝 동작 메뉴(RowMenu)" },
      {
        name: "narrow",
        of: "DataTable",
        note: "좁을 때 형태 — 리스트(기본) · 가로 스크롤 · 리스트로 바뀌는 부모 너비는 listBelow(400 기본 · 640 · 800). 표 최소 너비 minWidth — 칸이 더 좁으면 표 안 가로 스크롤 · 기본 760 · ListDetailPage 목록 칸 안은 0(칸을 따름 — 열 너비는 보이는 열의 내용으로 정해짐) · 주면 그 값",
      },
    ],
    code: `import { CellLink, DataTable, type Column } from "kriedombu-ui"

const columns: Column<Order>[] = [
  { id: "no", label: "주문 번호", cell: (o) => <CellLink href={\`/orders/\${o.id}\`}>{o.no}</CellLink> },
  { id: "amount", label: "금액", cell: (o) => o.amount },
]
<DataTable label="주문 목록" columns={columns} rows={orders} />`,
  },
  pagination: {
    when: "주소에 페이지가 남아야 하는 목록의 페이지를 링크로 넘길 때",
    avoid: "항목 앞뒤 이동은 PrevNext",
    props: [
      { name: "page", of: "Pagination", note: "지금 페이지" },
      { name: "size", of: "Pagination", note: "한 페이지의 행 수" },
      { name: "total", of: "Pagination", note: "전체 행 수" },
      {
        name: "path",
        of: "Pagination",
        note: "목록 주소 — 조건(query)은 그대로",
      },
      {
        name: "pageSizes",
        of: "Pagination",
        note: "한 페이지 행 수 선택(20 · 50 · 100)",
      },
    ],
    code: `import { Pagination } from "kriedombu-ui"

<Pagination page={page} size={20} total={total} path="/orders" query={query} />`,
  },
  list: {
    when: "한 줄에 이름과 값 하나둘을 늘어놓을 때 — 공지 · 최근 주문 · 주문 품목",
    avoid:
      "열을 견주면 DataTable · 사진 · 수량 · 삭제가 있으면 LineCard · 점 목록은 BulletList",
    props: [
      { name: "label", of: "List", note: "목록 이름" },
      { name: "title", of: "ListRow", note: "행 제목" },
      {
        name: "href",
        of: "ListRow",
        note: "행 전체가 링크 — 줄 끝 화살표가 필요하면 chevron(좁은 부모에서도 줄 끝 세로 가운데 · meta에 아이콘을 넣지 않음)",
      },
      { name: "meta", of: "ListRow", note: "오른쪽 값(날짜 · 금액)" },
      {
        name: "marker",
        of: "ListRow",
        note: "이름 앞 표시 — check · disc(BulletList와 같은 그림). 읽지 않으니 뜻(읽음 · 안 읽음)은 description 글로 · badge와 함께면 표시가 앞",
      },
    ],
    code: `import { List, ListRow } from "kriedombu-ui"

<List label="공지">
  <ListRow title="12월 휴무 안내" href="/notice/12" meta="2026.12.01" />
</List>`,
  },
  "line-card": {
    when: "사진 · 이름 · 규격 + 수량 + 금액 + 삭제를 한 카드로 줄줄이 — 장바구니 · 견적함",
    avoid: "읽기만 하는 품목은 List · DataTable",
    props: [
      { name: "lines", of: "LineCardList", note: "항목 배열 — { id, name }" },
      {
        name: "renderLine",
        of: "LineCardList",
        note: "항목마다 LineCard를 렌더",
      },
      {
        name: "onRemove",
        of: "LineCardList",
        note: "삭제 — 실행 취소가 함께",
      },
      { name: "quantity", of: "LineCard", note: "수량 필드 슬롯" },
      { name: "amount", of: "LineCard", note: "금액 슬롯" },
    ],
    code: `import { LineCard, LineCardList } from "kriedombu-ui"

<LineCardList
  label="장바구니"
  lines={lines}
  onRemove={remove}
  onUndo={undo}
  renderLine={(l) => <LineCard title={l.name} amount={amounts[l.id]} />}
/>`,
  },
  "undo-list": {
    when: "복원할 수 있는 삭제 — 묻지 않고 삭제한 뒤 바로 실행 취소",
    avoid: "복원할 수 없는 삭제는 ConfirmDialog",
    props: [
      {
        name: "items",
        of: "UndoList",
        note: "항목 배열 — { id, label, content }",
      },
      { name: "onRemove", of: "UndoList", note: "삭제할 때" },
      { name: "onUndo", of: "UndoList", note: "실행 취소할 때" },
      { name: "layout", of: "UndoList", note: "list · grid" },
    ],
    code: `import { UndoList } from "kriedombu-ui"

<UndoList label="받는 분 목록" items={items} onRemove={remove} onUndo={restore} />`,
  },
  "detail-list": {
    when: "이름과 값 짝을 읽기로 보일 때 — 상세 · 요약 · 패널 안의 정보",
    avoid:
      "금액 합계는 TotalsList · 고치는 값은 EditableSection · 열 견줌은 DataTable",
    props: [
      {
        name: "items",
        of: "DetailList",
        note: "{ label, value, note? } — 빈 값은 「—」",
      },
      {
        name: "variant",
        of: "DetailList",
        note: "auto · boxed · lined · bare · columns",
      },
      { name: "columns", of: "DetailList", note: "넓을 때 열 수" },
      { name: "action", of: "DetailRow", note: "값 옆 버튼(복사 · 수정)" },
    ],
    code: `import { DetailList } from "kriedombu-ui"

<DetailList
  items={[
    { label: "거래처", value: "나란상사" },
    { label: "담당자", value: "김하나" },
  ]}
/>`,
  },
  "totals-list": {
    when: "금액 행과 마지막 합계 — 장바구니 · 주문서 · 주문 상세",
    avoid: "이름과 값은 DetailList · 하단 고정 바의 한 줄 합계는 StickyBar",
    props: [
      { name: "items", of: "TotalsList", note: "금액 행 — { label, value }" },
      { name: "total", of: "TotalsList", note: "합계 행(굵게)" },
      { name: "note", of: "TotalsList", note: "합계 아래 보조 줄" },
    ],
    code: `import { TotalsList } from "kriedombu-ui"

<TotalsList
  items={[{ label: "상품 금액", value: "120,000원" }, { label: "배송비", value: "3,000원" }]}
  total={{ label: "결제 금액", value: "123,000원" }}
/>`,
  },
  timeline: {
    when: "일어난 일을 시간 차례로 — 주문 · 신청의 이력 · 활동 기록",
    avoid: "앞으로 남은 단계는 Stepper · 펼쳐 보는 목록은 Disclosure",
    props: [
      {
        name: "items",
        of: "Timeline",
        note: "{ id, text, at: { dateTime, text }, who? }",
      },
      { name: "variant", of: "Timeline", note: "dots(기본) · activity(누가)" },
      { name: "label", of: "Timeline", note: "목록 이름" },
    ],
    code: `import { Timeline } from "kriedombu-ui"

<Timeline label="주문 이력" items={events} />`,
  },
  "editable-table": {
    when: "여러 행 · 여러 셀을 표에서 함께 고칠 때 — 품목 · 가격",
    avoid:
      "한 행씩 깊게 고치면 FormDialog · EditableSection · 읽는 표는 DataTable",
    props: [
      {
        name: "columns",
        of: "EditableTable",
        note: "열 — { id, label, kind: text · number · select · read }",
      },
      { name: "rows", of: "EditableTable", note: "행 데이터" },
      { name: "onCommit", of: "EditableTable", note: "셀을 떠날 때 저장" },
      { name: "rowStatus", of: "EditableTable", note: "행마다 저장 중 · 오류" },
    ],
    code: `import { EditableTable } from "kriedombu-ui"

<EditableTable label="품목 표" columns={columns} rows={rows} onChange={setRows} onCommit={save} />`,
  },
  "list-panel": {
    when: "어드민 목록 한 화면의 템플릿 — 툴바 → 적용된 필터와 결과 수 → 표 → 페이지",
    avoid: "웹 카드 목록(왼쪽 · 위쪽 필터)은 FilterPanel · CardGrid",
    props: [
      { name: "toolbar", of: "ListPanel", note: "툴바(검색 · 필터)" },
      { name: "conditions", of: "ListPanel", note: "적용된 필터 줄" },
      { name: "total", of: "ListPanel", note: "결과 수" },
      { name: "pagination", of: "ListPanel", note: "아래 페이지네이션 슬롯" },
    ],
    code: `import { DataTable, ListPanel, Pagination, SearchField } from "kriedombu-ui"

<ListPanel
  searchLabel="주문 필터"
  toolbar={<SearchField label="주문 검색" />}
  total={total}
  pagination={<Pagination page={page} size={20} total={total} path="/orders" />}
>
  <DataTable label="주문 목록" columns={columns} rows={rows} />
</ListPanel>`,
  },
  sales: {
    when: "큰 값 하나 아래 이름 - 값 두 행 — 대시보드 오늘 · 이번 달 매출(새 컴포넌트가 아니라 컴포지션)",
    avoid: "여러 상태 건수는 StatTiles · 금액 합계는 TotalsList",
    props: [
      { name: "title", of: "Panel", note: "패널 제목(「매출」)" },
      { name: "items", of: "DetailList", note: "큰 값 아래 이름 - 값" },
      { name: "variant", of: "DetailList", note: "lined — 행 사이 선" },
    ],
    code: `import { DetailList, Panel } from "kriedombu-ui"

<Panel title="매출">
  <p>{net} 순매출</p>
  <DetailList variant="lined" items={[{ label: "결제 합계", value: paid }, { label: "환불", value: back }]} />
</Panel>`,
  },
  "stats-toolbar": {
    when: "통계 화면의 툴바 — 단위 링크 · 기간 선택 · 범위 글 · CSV(새 컴포넌트가 아니라 컴포지션)",
    avoid: "목록의 필터 바는 FilterBar",
    props: [
      { name: "items", of: "StatusTabs", note: "집계 단위 링크(일 · 주 · 월)" },
      { name: "options", of: "FilterPick", note: "기간 선택" },
      { name: "download", of: "ButtonLink", note: "CSV 받기" },
    ],
    code: `import { ButtonLink, FilterPick, StatusTabs } from "kriedombu-ui"

<StatusTabs label="집계 단위" items={units} />
<FilterPick label="기간" options={periods} value={period} onChange={setPeriod} />
<ButtonLink href="/stats.csv" download="stats.csv" variant="outline">CSV</ButtonLink>`,
  },
  "value-compare": {
    when: "같은 항목의 두 값을 나란히 놓고 다른 곳을 드러낼 때 — 동시 수정 충돌 · 서류 대조",
    avoid: "값이 하나면 DetailList · 여러 행 데이터는 DataTable",
    props: [
      {
        name: "items",
        of: "ValueCompare",
        note: "{ id, label, left, right, state }",
      },
      {
        name: "leftLabel",
        of: "ValueCompare",
        note: "왼쪽 열 이름(「내 입력」)",
      },
      {
        name: "rightLabel",
        of: "ValueCompare",
        note: "오른쪽 열 이름(「저장된 값」)",
      },
      { name: "showSame", of: "ValueCompare", note: "같은 행도 보임" },
      {
        name: "narrow",
        of: "ValueCompare",
        note: "좁을 때 형태 — list(기본 · 부모 480 아래 항목마다 이름 · 두 값 · 같음/다름 글) · scroll(늘 표 · 가로 스크롤)",
      },
    ],
    code: `import { ValueCompare } from "kriedombu-ui"

<ValueCompare label="변경 충돌 비교" leftLabel="내 입력" rightLabel="저장된 값" items={conflicts} />`,
  },
}
