// 사용법 — 배치(93-96 · 114) · 원문 docs/명세/40-카드-사진-배치-차트.md
import type { Usage } from "../usage.ts"

export const LAYOUT: Record<string, Usage> = {
  container: {
    when: "모든 화면 — Container는 페이지 최대 너비와 좌우 여백 · Stack은 세로 스택 · Row는 가로 행 · RowItem은 Row 한 칸이 늘고 줄어드는 방식",
    avoid:
      "열 나누기는 Columns · Split · 쪼개지면 안 되는 끝 칸(시각 · 수 · 버튼)을 칸 없이 두지 않음 — 좁으면 함께 줄어 쪼개짐(RowItem width content)",
    props: [
      {
        name: "size",
        of: "Container",
        note: "page · wide · text · form · full — 최대 너비",
      },
      {
        name: "gap",
        of: "Stack",
        note: "사이 — none · tight · item · card · section. 간격은 부모가 쥔다: 형제 사이는 이것으로만 주고 컴포넌트에 바깥 여백을 붙이지 않음",
      },
      {
        name: "isWrap",
        of: "Row",
        note: "넘치면 다음 줄로(기본) · 가로 정렬은 justify",
      },
      {
        name: "width",
        of: "RowItem",
        note: "칸 너비 — auto(기본 · 내용 너비에서 줄어듦) · content(줄지 않음 — 시각 · 수 · 버튼) · fill(남는 자리를 채우고 그 안에서 줄바꿈)",
      },
      {
        name: "collapseBelow",
        of: "Row",
        note: "부모 너비가 이보다 좁으면 세로로 쌓음(480 · 560 · 640 · 760 · 800) — 미디어 쿼리 대신",
      },
    ],
    code: `import { Container, Stack } from "kriedombu-ui"

<Container size="form">
  <Stack gap="section">{sections}</Stack>
</Container>`,
  },
  grid: {
    when: "카드 줄 세우기(CardGrid — 그림 + 글 가로 줄 카드 목록도 orientation) · 같은 너비 두세 열(Columns) · 본문과 사이드 열(Split)",
    avoid:
      "한 줄 가로 스크롤은 Rail · 표는 DataTable · 2 : 1 비율 열은 두지 않음 — 주 + 보조는 Split aside · 좁은 너비에서 n번째부터 카드를 숨기지 않음 — 마지막 행 빈칸은 두고, 행을 맞추려면 카드 개수(데이터)로",
    props: [
      {
        name: "size",
        of: "CardGrid",
        note: "세로 카드 최소 너비 — sm · md · lg",
      },
      {
        name: "orientation",
        of: "CardGrid",
        note: "vertical(기본) · horizontal 줄 카드(그림 96 + 글 — 최소 열 256으로 채움) — 그리드 하나에 방향 하나(카드에는 적지 않음)",
      },
      {
        name: "cardVariant",
        of: "CardGrid",
        note: "flush(B2B · 기본) · inset(쇼핑몰) — 안 카드 variant와 gap을 함께 정함. 이미지 영역 비율은 photoRatio(1:1 기본 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9 · 16:10 — 그리드 하나에 하나)",
      },
      {
        name: "count",
        of: "Columns",
        note: "열 수 — 부모 너비가 collapseBelow(기본은 kind의 640 · 560 · 760)보다 좁으면 한 열. 한 줄 패널 높이를 맞추려면 align stretch(칸의 패널이 칸 높이를 채움 · 기본 start는 내용 높이)",
      },
      {
        name: "layout",
        of: "Split",
        note: "aside 본문 + 사이드 영역 320 · 256(주 + 보조 — 2 : 1 영역도 · 좁은 그림 + 글은 asideAt start로 왼쪽(시작)) · half 반반 · filter 왼쪽 필터 영역(영역이 숨는 너비의 드로어 버튼은 FilterToggle 안 — 영역과 같은 기준)",
      },
    ],
    code: `import { CardGrid, FilterDrawer, FilterToggle, Split, Stack } from "kriedombu-ui"

<Split layout="filter">
  {filters}
  <Stack gap="item">
    <FilterToggle>
      <FilterDrawer placement="auto">{filters}</FilterDrawer>
    </FilterToggle>
    <CardGrid cardVariant="inset" photoRatio="4:5">{cards}</CardGrid>
  </Stack>
</Split>`,
  },
  "split-pane": {
    when: "문서와 패널처럼 두 영역 사이를 끌어 너비를 바꿀 때",
    avoid: "고정 너비 두 열은 Split · Columns",
    props: [
      { name: "defaultRatio", of: "SplitPane", note: "처음 비율(%)" },
      { name: "minSize", of: "SplitPane", note: "한 영역의 최소 너비" },
      { name: "label", of: "SplitPane", note: "끄는 막대의 이름" },
      {
        name: "onRatioChange",
        of: "SplitPane",
        note: "비율이 바뀔 때(앱이 저장)",
      },
    ],
    code: `import { SplitPane } from "kriedombu-ui"

<SplitPane label="문서와 입력 칸 너비" defaultRatio={50}>
  {doc}
  {form}
</SplitPane>`,
  },
  divider: {
    when: "그룹 사이의 선 — 합계 위 · 메뉴 그룹 사이",
    avoid: "패널과 패널 사이는 간격으로 · 리스트는 List가 스스로 그음",
    props: [
      {
        name: "orientation",
        of: "Divider",
        note: "horizontal(기본) · vertical",
      },
      { name: "isDecorative", of: "Divider", note: "꾸밈 — 읽지 않음" },
    ],
    propsNote: "속성이 둘뿐 — 굵기 · 색은 테마가 정함",
    code: `import { Divider } from "kriedombu-ui"

<Divider />`,
  },
  "scroll-shadow": {
    when: "가로로 넘치는 영역의 남은 방향 가장자리를 바래게 해 더 있음을 알릴 때 — 표의 가로 스크롤",
    avoid: "좁은 너비의 표는 리스트가 기본(DataTable narrow)",
    props: [
      {
        name: "orientation",
        of: "ScrollShadow",
        note: "horizontal · vertical",
      },
      {
        name: "label",
        of: "ScrollShadow",
        note: "스크롤 영역의 이름 — 키보드로 스크롤",
      },
      { name: "size", of: "ScrollShadow", note: "바래는 너비" },
    ],
    code: `import { ScrollShadow } from "kriedombu-ui"

<ScrollShadow orientation="horizontal" label="주문 표">
  {table}
</ScrollShadow>`,
  },
  "page-vars": {
    when: "위아래에 sticky 바가 가리지 않게 바 높이만큼 비워 둠",
    avoid:
      "컴포넌트가 아니라 변수와 규칙 — 헤더 · 하단 바 컴포넌트가 스스로 적으므로 앱이 따로 측정하지 않음",
    props: [
      {
        name: "name",
        of: "usePageVar",
        note: "적을 변수 — 헤더 높이 · 하단 바 높이(포커스 여백) · 위 밴드 높이 · 화면 아래 고정 바 높이(--kui-bottom-h — 화면 높이 · 문서 끝 여백을 패키지가 맞춤)",
      },
      { name: "ref", of: "usePageVar", note: "높이를 측정할 요소" },
      { name: "isActive", of: "usePageVar", note: "보일 때만 적음" },
      {
        name: "ref",
        of: "useFocusInHeader",
        note: "헤더 — 안에 포커스가 있는 동안 위 여백 0",
      },
    ],
    lang: "ts",
    code: `import { usePageVar } from "kriedombu-ui"

// 화면 아래에 고정한 앱 바 — 높이를 적기만 하면 화면 높이 템플릿 · 문서 끝 여백이 맞춰짐
usePageVar("--kui-bottom-h", barRef)`,
  },
}
