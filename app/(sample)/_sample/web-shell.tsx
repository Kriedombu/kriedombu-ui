"use client"

// 웹 셸 — 패키지 템플릿 SiteFrame(80 + 본문 + 82 · D10 ④). 앱이 넣는 것은 로고 · 메뉴 · 아이콘 링크 · 계정 · 푸터 글뿐(데이터 — 결정 161 G1)
// 계정(로그인한 사람)은 이니셜 + 이름 메뉴 버튼 — 데모에는 세션이 없어 로그아웃은 로그인 화면으로 옮기기만 한다
// 지금 위치는 NextNavLocation이 Next 이동을 따라 전달한다. 셸만 화면 너비(768 · 1024)로 바뀐다(Shell 영역으로 측정)
import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import { ShoppingCart } from "lucide-react"
import { SiteFrame } from "kriedombu-ui"
import { NextNavLocation, ScrollTop } from "kriedombu-ui/next"
import { BackForwardRefresh } from "kriedombu-ui/app/next"

import { copy } from "@/lib/screens/copy"
import type { Me } from "@/lib/screens/types"

import { LogoRing } from "./logo-ring"
import { ReviewStack } from "./review-top"

const NAV = copy.shell.webNav.map((n) => ({ ...n }))

export function WebShell({
  review,
  me,
  children,
}: {
  review?: ReactNode
  /** 로그인한 사람 — 있으면 헤더 계정 메뉴 */
  me?: Me | null
  children: ReactNode
}) {
  const router = useRouter()
  return (
    <NextNavLocation>
      <ReviewStack review={review}>
        <SiteFrame
          data-testid="web-shell"
          data-demo="web"
          // 로고 — 어드민 사이드바 로고와 같은 값: 고리 24 + 14/20 · 600 · 고리↔글 12(W2 판정 7 — 템플릿이 정함)
          brand={{
            name: copy.site.web,
            href: "/screens/products",
            logo: <LogoRing />,
            "data-slot": "demo-brand",
          }}
          nav={NAV}
          navTitle={copy.shell.webDrawerTitle}
          tools={[
            {
              href: "/screens/checkout",
              label: copy.shell.cart,
              icon: <ShoppingCart />,
            },
          ]}
          account={
            me
              ? {
                  name: me.name,
                  description: me.email,
                  items: [
                    [
                      {
                        label: copy.shell.logout,
                        onPress: () => router.push("/screens/login"),
                      },
                    ],
                  ],
                }
              : undefined
          }
          footer={{
            lines: [copy.shell.footerName, copy.shell.footerInfo],
            links: copy.shell.footerLinks,
            logo: true,
          }}
        >
          <ScrollTop />
          <BackForwardRefresh />
          {children}
        </SiteFrame>
      </ReviewStack>
    </NextNavLocation>
  )
}
