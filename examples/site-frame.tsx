"use client"

// 예제 페이지 · 웹 셸 템플릿 SiteFrame — 앱 레이아웃 파일 하나(app/(web)/layout.tsx 위치). 앱이 넣는 것은 데이터뿐:
// 로고 · 메뉴 · 검색(결과 주소) · 아이콘 링크 · 주요 액션 · 계정 메뉴 항목 · 위 밴드 글 · 푸터(여러 열 · 로고 행 · 글 줄 · 하단 메뉴)
// 헤더 · 좁은 너비 옮김(검색 돋보기 → 위 드로어 · 주요 액션 640 · 메뉴 · 모드 · 계정 드로어) · main · 푸터는 템플릿이 그린다
// (직접 main · Shell · StickyHeader를 짜면 린트 kui/no-page-skeleton). 지금 위치는 NextNavLocation이 전달한다
// 계정 메뉴의 로그아웃이 press(onPress — 함수)이라 이 파일만 "use client" — 서버 레이아웃이면 계정을 전달하는 작은 클라이언트 래퍼를 둔다
// 이 파일은 패키지에 포함된다(node_modules/kriedombu-ui/dist/examples/site-frame.tsx) — 주소(/examples/…)만 앱의 것으로 바꿔 씁니다
import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import { ShoppingCart } from "lucide-react"
import { SiteFrame } from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

const NAV = [
  { href: "/examples/list-page", label: "상품" },
  { href: "/examples/form-page", label: "주문서" },
]
const TOOLS = [
  {
    href: "/examples/form-page",
    label: "장바구니",
    icon: <ShoppingCart />,
    count: 2,
  },
]
/** 계정 메뉴 — 그룹 사이 구분선. 로그아웃은 press(앱의 세션 끝내기 뒤 앱 라우터로 옮김) — 라우터가 필요해 아래에서 붙인다 */
const ACCOUNT = { name: "김하나", description: "자재몰 구매 담당" }
const ACCOUNT_LINKS = [{ label: "주문 내역", href: "/examples/list-page" }]
const FOOTER = {
  groups: [
    {
      title: "쇼핑",
      links: [
        { href: "/examples/list-page", label: "상품" },
        { href: "/examples/form-page", label: "주문서" },
      ],
    },
    {
      title: "고객 지원",
      links: [{ href: "/examples/list-page", label: "자주 묻는 질문" }],
    },
  ],
  logo: true,
  lines: ["자재몰 · 대표 김하나", "사업자 등록 번호 000-00-00000"],
  links: [{ href: "/examples/list-page", label: "이용약관" }],
}

export default function WebLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const logout = () => router.push("/examples/list-page")
  return (
    <NextNavLocation>
      <SiteFrame
        brand={{ name: "자재몰", href: "/examples/list-page" }}
        nav={NAV}
        navTitle="자재몰"
        search={{ action: "/examples/list-page", label: "상품 검색" }}
        tools={TOOLS}
        action={{ label: "견적 요청", href: "/examples/form-page" }}
        account={{
          ...ACCOUNT,
          items: [ACCOUNT_LINKS, [{ label: "로그아웃", onPress: logout }]],
        }}
        top={{
          label: "사이트 안내",
          text: "설 연휴(2월 16일 – 18일)에는 배송이 멈춥니다",
          shortText: "설 연휴 배송 멈춤",
        }}
        footer={FOOTER}
      >
        {children}
      </SiteFrame>
    </NextNavLocation>
  )
}
