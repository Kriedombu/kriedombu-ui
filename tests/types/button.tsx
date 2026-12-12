// 타입이 막아야 하는 쓰임 — 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
import { ButtonLink, IconButton, ToggleButton } from "kriedombu-ui"

export const cases = [
  // @ts-expect-error 3 IconButton은 label이 필수
  <IconButton key="1" icon={<i />} />,
  // @ts-expect-error 5 그림만 있는 토글은 label이 필수
  <ToggleButton key="2" isIconOnly>
    <i />
  </ToggleButton>,
  <ButtonLink
    key="3"
    href="#a"
    // @ts-expect-error 2 ButtonLink에는 text 변형이 없음(75를 씀)
    variant="text"
  >
    a
  </ButtonLink>,
  // @ts-expect-error 모양을 오버라이드하는 className은 받지 않음
  <IconButton key="4" label="a" icon={<i />} className="x" />,
]
