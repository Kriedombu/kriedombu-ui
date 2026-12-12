// 예제 페이지 · 셸 없는 템플릿 PlainFrame(D10 ⑤) — 로그인 · 안내 한 장의 레이아웃(app/(bare)/layout.tsx 자리)
// main 하나와 페이지 바탕만 그린다. 안에는 FocusPage나 ErrorState variant="page"를 둔다
import type { ReactNode } from "react"
import { PlainFrame } from "kriedombu-ui"

export default function BareLayout({ children }: { children: ReactNode }) {
  return <PlainFrame>{children}</PlainFrame>
}
