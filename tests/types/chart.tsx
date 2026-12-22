// 타입이 막아야 하는 쓰임 — 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
import { Bars, ChartFrame, Photo } from "kriedombu-ui"

export const cases = [
  // @ts-expect-error 97 요약 없는 차트는 만들 수 없다(05 40-32)
  <ChartFrame key="1" title="주간 매출">
    <Bars data={[]} name="매출" />
  </ChartFrame>,
  <ChartFrame key="2" title="주간 매출" summary="요약">
    {/* @ts-expect-error 97 막대의 값 이름(툴팁)은 필수 */}
    <Bars data={[]} />
  </ChartFrame>,
  // @ts-expect-error 89 대체 글은 필수(""면 장식)
  <Photo key="3" src={null} />,
  // @ts-expect-error 89 비율은 1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9 · 16:10 일곱뿐(D9 · 쓰는 앱 요청)
  <Photo key="4" src={null} alt="" ratio="21:9" />,
]
