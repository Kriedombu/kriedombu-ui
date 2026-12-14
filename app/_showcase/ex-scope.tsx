"use client"

// 예제 상자 안의 스코프 — 헤더 「미리보기 설정」(주소 ?theme · ?density · ?radius)을 따른다(설계 6-2 · 2-3 「미리보기 상자 안은 사이트 색이 아닙니다」).
// 「기본」은 루트 테마(darren-web.css)인데 사이트가 seed-8을 감싸고 있어, 같은 값의 이름 붙은 테마 web으로 되돌린다(app/_themes/named.css — build-themes.mjs가 같은 darrenWeb에서 만듦).
// 페이지는 정적이라 주소는 브라우저에서만 읽는다 — 그 전(서버 렌더)은 기본값
import { Suspense, type ReactNode } from "react"
import { useSearchParams } from "next/navigation"

import { Scope, type Density, type Radius } from "kriedombu-ui"

const DENSITIES = ["compact", "regular", "roomy"] as const
const RADII = ["base", "up"] as const

function FromUrl({ children }: { children: ReactNode }) {
  const sp = useSearchParams()
  const theme = sp.get("theme")
  const density = DENSITIES.find((d) => d === sp.get("density"))
  const radius = RADII.find((r) => r === sp.get("radius"))
  return (
    <Scope
      theme={!theme || theme === "default" ? "web" : theme}
      density={density as Density | undefined}
      radius={radius as Radius | undefined}
    >
      {children}
    </Scope>
  )
}

export function ExScope({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Scope theme="web">{children}</Scope>}>
      <FromUrl>{children}</FromUrl>
    </Suspense>
  )
}
