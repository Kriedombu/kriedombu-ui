"use client"
import { Bell, Bookmark } from "lucide-react"
import {
  CardGrid,
  LinkCard,
  NavLocation,
  OverviewPage,
  SiteFrame,
} from "kriedombu-ui"

export const frame = "scene"
// 메뉴는 navWideFrom(768) 이상에서 펼친다
export const viewport = [800, 533]

// 지금 위치는 NavLocation 주소로 정한다 — /components 아래라 「컴포넌트」가 지금 메뉴
const HERE = { pathname: "/components/button" }

export default function Preview() {
  return (
    <NavLocation value={HERE}>
      <SiteFrame
        brand={{ name: "문서 센터", href: "/" }}
        navTitle="문서 센터"
        navWideFrom={768}
        nav={[
          { href: "/start", label: "시작하기" },
          { href: "/components", label: "컴포넌트" },
          { href: "/patterns", label: "패턴" },
          { href: "/tokens", label: "토큰" },
        ]}
        search={{
          action: "/search",
          label: "문서 검색",
          placeholder: "문서 검색",
        }}
        tools={[
          { href: "/notifications", label: "알림", icon: <Bell />, count: 3 },
          { href: "/saved", label: "저장한 문서", icon: <Bookmark /> },
        ]}
        action={{ label: "새 문서", href: "/new" }}
        account={{
          name: "김하린",
          description: "기획팀",
          items: [
            [{ label: "내 정보", href: "/me" }],
            [{ label: "로그아웃", onPress: () => {} }],
          ],
        }}
        footer={{ lines: ["© 2026 문서 센터"] }}
      >
        <OverviewPage
          header={{
            title: "컴포넌트",
            description: "화면을 만드는 컴포넌트를 모았습니다.",
          }}
        >
          <CardGrid size="md">
            <LinkCard
              href="/components/button"
              title="버튼"
              description="누르면 일을 합니다."
            />
            <LinkCard
              href="/components/field"
              title="입력 칸"
              description="글과 숫자를 받습니다."
            />
            <LinkCard
              href="/components/table"
              title="표"
              description="여러 행을 견줍니다."
            />
            <LinkCard
              href="/components/tabs"
              title="탭"
              description="같은 자리 내용을 바꿉니다."
            />
          </CardGrid>
        </OverviewPage>
      </SiteFrame>
    </NavLocation>
  )
}
