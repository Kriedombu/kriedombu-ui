// 80 위 이동 막대 — 서버 컴포넌트 견본(D6 설치 시험): 서랍 아래 줄을 서버에서 이름(NavDrawerRow)으로 만들어 클라이언트 쪽에 넘긴다.
// 점 붙은 NavDrawer.Row는 "use client" 파일 안에서만 — 서버에서는 클라이언트 참조라 undefined(check:exports)
import { NavDrawerRow } from "kriedombu-ui"

import TopNavClient from "./_top-nav"

export default function TopNavDemo() {
  return (
    <TopNavClient
      serverRow={
        <NavDrawerRow href="/parts/top-nav?quote=1" data-testid="row-quote">
          견적함
        </NavDrawerRow>
      }
    />
  )
}
