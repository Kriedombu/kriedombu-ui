// 황금 페이지 · 웹 셸 틀 SiteFrame(D10 ⑤) — 앱 레이아웃 한 장(app/(web)/layout.tsx 자리). 앱이 넣는 것은 로고 · 메뉴 · 아이콘 링크 · 푸터 글뿐
// 헤더 · 드로어 · main · 푸터는 틀이 그린다(손으로 main · Shell · StickyHeader를 짜면 린트 kui/no-page-skeleton). 지금 위치는 NextNavLocation이 넘긴다
// 이 파일은 패키지에 실린다(node_modules/kriedombu-ui/dist/golden/site-frame.tsx) — 주소(/golden/…)만 앱의 것으로 바꿔 씁니다
import type { ReactNode } from "react"
import { ShoppingCart } from "lucide-react"
import { SiteFrame } from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

export default function WebLayout({ children }: { children: ReactNode }) {
  return (
    <NextNavLocation>
      <SiteFrame
        brand={{ name: "자재몰", href: "/golden/list-page" }}
        nav={[
          { href: "/golden/list-page", label: "상품" },
          { href: "/golden/form-page", label: "주문서" },
        ]}
        navTitle="자재몰"
        tools={[
          {
            href: "/golden/form-page",
            label: "장바구니",
            icon: <ShoppingCart />,
            count: 2,
          },
        ]}
        footer={{
          lines: ["자재몰 · 대표 김하나", "사업자 등록 번호 000-00-00000"],
          links: [{ href: "/golden/list-page", label: "이용약관" }],
        }}
      >
        {children}
      </SiteFrame>
    </NextNavLocation>
  )
}
