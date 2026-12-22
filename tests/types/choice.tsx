// 선택(34 Switch)의 형 — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 보이는 글 없는 스위치(표 칸 안): 글이 없으면 aria-label이 필수 · 글과 aria-label을 함께 줄 수는 있음
import { Switch } from "kriedombu-ui"

export const cases = [
  // 통과해야 하는 쓰임 — 글(기본) · 글 + aria-label · aria-label만
  <Switch key="ok1">알림 받기</Switch>,
  <Switch key="ok2" aria-label="유기농 쌀 10kg 노출">
    노출
  </Switch>,
  <Switch key="ok3" aria-label="유기농 쌀 10kg 노출" />,

  // @ts-expect-error 글도 aria-label도 없으면 이름이 없음
  <Switch key="1" />,
]
