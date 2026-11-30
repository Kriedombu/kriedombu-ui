// 쓰는 법 — 배치(93-96 · 114) · 원문 docs/명세/40-카드-사진-배치-차트.md
import type { Usage } from "../usage.ts"

export const LAYOUT: Record<string, Usage> = {
  container: {
    when: "모든 화면 — Container는 페이지 최대 폭과 좌우 여백 · Stack은 세로 쌓기 · Row는 가로 줄",
    avoid: "열 나누기는 Columns · Split",
    props: [
      {
        name: "size",
        of: "Container",
        note: "page · wide · text · form · full — 최대 폭",
      },
      { name: "gap", of: "Stack", note: "사이 — 부품 사이 · 묶음 사이" },
      { name: "justify", of: "Row", note: "가로 정렬" },
      { name: "isWrap", of: "Row", note: "넘치면 다음 줄로" },
    ],
    code: `import { Container, Stack } from "kriedombu-ui"

<Container size="form">
  <Stack>{sections}</Stack>
</Container>`,
  },
  grid: {
    when: "카드 줄 세우기(CardGrid) · 같은 폭 두세 칸(Columns) · 본문과 옆칸(Split)",
    avoid: "한 줄 넘김은 Rail · 표는 DataTable",
    props: [
      { name: "size", of: "CardGrid", note: "카드 최소 폭 — sm · md · lg" },
      {
        name: "cardVariant",
        of: "CardGrid",
        note: "flush(B2B · 기본) · inset(쇼핑몰) — 안 카드 꼴과 틈을 함께 정함",
      },
      { name: "count", of: "Columns", note: "칸 수" },
      { name: "layout", of: "Split", note: "aside · half · filter" },
    ],
    code: `import { CardGrid, Split } from "kriedombu-ui"

<Split layout="filter">
  {filters}
  <CardGrid cardVariant="inset">{cards}</CardGrid>
</Split>`,
  },
  "split-pane": {
    when: "문서와 패널처럼 두 구역 사이를 끌어 폭을 바꿀 때",
    avoid: "고정 폭 두 칸은 Split · Columns",
    props: [
      { name: "defaultRatio", of: "SplitPane", note: "처음 비율(%)" },
      { name: "minSize", of: "SplitPane", note: "한 구역의 최소 폭" },
      { name: "label", of: "SplitPane", note: "끄는 막대의 이름" },
      {
        name: "onRatioChange",
        of: "SplitPane",
        note: "비율이 바뀔 때(앱이 저장)",
      },
    ],
    code: `import { SplitPane } from "kriedombu-ui"

<SplitPane label="문서와 입력 칸 폭" defaultRatio={50}>
  {doc}
  {form}
</SplitPane>`,
  },
  divider: {
    when: "묶음 사이의 선 — 합계 위 · 메뉴 묶음 사이",
    avoid: "판과 판 사이는 간격으로 · 줄 목록은 List가 스스로 그림",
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
    when: "가로로 넘치는 칸의 남은 방향 가장자리를 바래게 해 더 있음을 알릴 때 — 표의 가로 넘김",
    avoid: "좁은 폭의 표는 줄 목록이 기본(DataTable narrow)",
    props: [
      {
        name: "orientation",
        of: "ScrollShadow",
        note: "horizontal · vertical",
      },
      {
        name: "label",
        of: "ScrollShadow",
        note: "넘기는 칸의 이름 — 키보드로 넘김",
      },
      { name: "size", of: "ScrollShadow", note: "바래는 폭" },
    ],
    code: `import { ScrollShadow } from "kriedombu-ui"

<ScrollShadow orientation="horizontal" label="주문 표">
  {table}
</ScrollShadow>`,
  },
  "page-vars": {
    when: "위아래에 붙은 막대가 가리지 않게 막대 높이만큼 비워 둠",
    avoid:
      "부품이 아니라 변수와 규칙 — 머리글 · 아래 막대 부품이 스스로 적으므로 앱이 따로 재지 않음",
    props: [
      {
        name: "name",
        of: "usePageVar",
        note: "적을 변수 — 머리글 높이 · 아래 막대 높이 · 위 띠 높이",
      },
      { name: "ref", of: "usePageVar", note: "높이를 잴 요소" },
      { name: "isActive", of: "usePageVar", note: "보일 때만 적음" },
      {
        name: "ref",
        of: "useFocusInHeader",
        note: "머리글 — 안에 초점이 있는 동안 위 여백 0",
      },
    ],
    lang: "ts",
    code: `import { usePageVar } from "kriedombu-ui"

usePageVar("--kui-float-h", barRef)`,
  },
}
