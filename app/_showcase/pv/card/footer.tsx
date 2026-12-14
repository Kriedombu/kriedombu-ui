"use client"
import { NavLocation, OverviewPage, Panel, SiteFrame } from "kriedombu-ui"

export const frame = "scene"

export default function Preview() {
  return (
    <NavLocation value={{ pathname: "/help" }}>
      <SiteFrame
        brand={{ name: "문서 센터", href: "/" }}
        navTitle="문서 센터"
        navWideFrom={768}
        nav={[
          { href: "/start", label: "시작하기" },
          { href: "/components", label: "컴포넌트" },
          { href: "/help", label: "도움말" },
        ]}
        footer={{
          groups: [
            {
              title: "문서",
              links: [
                { href: "/start", label: "시작하기" },
                { href: "/components", label: "컴포넌트" },
                { href: "/patterns", label: "패턴" },
              ],
            },
            {
              title: "도움말",
              links: [
                { href: "/help/faq", label: "자주 묻는 질문" },
                { href: "/help/contact", label: "문의하기" },
              ],
            },
            {
              title: "소식",
              links: [
                { href: "/updates", label: "업데이트" },
                { href: "/roadmap", label: "로드맵" },
              ],
            },
          ],
          logo: true,
          lines: ["디자인 시스템 문서를 모은 곳입니다.", "© 2026 문서 센터"],
          links: [
            { href: "/terms", label: "이용 약관" },
            { href: "/privacy", label: "개인정보 처리방침" },
          ],
        }}
      >
        <OverviewPage header={{ title: "도움말" }}>
          <Panel
            title="자주 묻는 질문"
            headingLevel={2}
            description="답을 찾지 못하면 아래 문의하기를 이용해 주십시오."
          />
        </OverviewPage>
      </SiteFrame>
    </NavLocation>
  )
}
