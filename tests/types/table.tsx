// 타입이 막아야 하는 쓰임 — 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
import { ValueCompare } from "kriedombu-ui"

export const cases = [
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
