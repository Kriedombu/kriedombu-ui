// 타입이 막아야 하는 쓰임 — 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
import { DataTable, ValueCompare, type Column } from "kriedombu-ui"

type Row = { id: string }

const cols: Column<Row>[] = [
  { id: "a", label: "번호", isRowHeader: true, cell: (r) => r.id },
  { id: "b", label: "거래처", hideBelow: 800, cell: (r) => r.id },
  { id: "d", label: "담당", hideBelow: 480, cell: (r) => r.id },
  // @ts-expect-error 39 열 숨김 너비는 단계 넷(480 · 640 · 800 · 1024)만 — 임의 값은 받지 않음(컨테이너 쿼리)
  { id: "c", label: "메모", hideBelow: 700, cell: (r) => r.id },
]

export const cases = [
  <DataTable key="1" label="주문" columns={cols} rows={[]} />,
  <DataTable
    key="v"
    label="주문"
    columns={cols}
    rows={[]}
    virtualize={{ overscan: 5 }}
  />,
  <DataTable
    key="v2"
    label="주문"
    columns={cols}
    rows={[]}
    // @ts-expect-error 39 창 그리기 여유 행 수는 숫자
    virtualize={{ overscan: "5" }}
  />,
  <ValueCompare
    key="2"
    label="비교"
    items={[]}
    leftLabel="내 입력"
    rightLabel="저장된 값"
    narrow="scroll"
  />,
  <ValueCompare
    key="3"
    label="비교"
    items={[]}
    leftLabel="내 입력"
    rightLabel="저장된 값"
    // @ts-expect-error 117 좁은 꼴은 list · scroll만(DataTable narrow와 같은 이름)
    narrow="stack"
  />,
]
