// 본문 자리 — 쪽 폭(웹 page 1200 · 어드민 full)과 위아래 · 묶음 사이 --sec(틀 공통). 서버 컴포넌트에서도 그린다
import type { ReactNode } from "react"
import { Container, type ContainerSize } from "kriedombu-ui"

export function PageBody({
  size = "page",
  children,
}: {
  size?: ContainerSize
  children: ReactNode
}) {
  return (
    <Container size={size}>
      <div className="flex min-w-0 flex-col gap-(--kui-sec) py-(--kui-sec)">
        {children}
      </div>
    </Container>
  )
}
