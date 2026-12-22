// 123 아래 내비게이션 바(셸) — 화면 아래에 고정한 막대라 컴포넌트 페이지(main 안)에 바로 두지 않고 셸 템플릿 데모(/frame-demo/site-frame?shell=bottom)를
// iframe으로 보인다(SiteFrame bottomNav 칸 — 단독 사용은 린트 no-page-skeleton). 좁은 360(막대가 화면 아래) · 넓은(navWideFrom 768부터 숨음) 두 섹션
import { Section } from "./_section"

const BOX = {
  display: "block",
  border: "1px solid var(--border)",
  borderRadius: 8,
  background: "var(--background)",
} as const
const SRC = "/frame-demo/site-frame?shell=bottom"

export default function BottomNavDemo() {
  return (
    <>
      <Section
        id="narrow"
        title="너비 360 — 화면 아래 바"
        note="SiteFrame bottomNav 칸. 항목 다섯(아이콘 + 이름) · 지금 위치는 필(nav-active) + 굵은 글 · 장바구니 수 3. 끝까지 내리면 푸터가 막대 위에서 끝납니다"
      >
        <iframe
          src={SRC}
          title="BottomNav 데모 — 너비 360"
          data-testid="frame-narrow"
          style={{ ...BOX, width: 360, maxWidth: "100%", height: 640 }}
        />
      </Section>
      <Section
        id="wide"
        title="넓은 너비 — 막대 숨김"
        note="navWideFrom(이 데모 768)부터 막대가 숨고 위 가로 메뉴가 대신합니다. 문서 끝 여백도 0으로 돌아갑니다"
      >
        <iframe
          src={SRC}
          title="BottomNav 데모 — 넓은 너비"
          data-testid="frame-wide"
          style={{ ...BOX, width: "100%", height: 400 }}
        />
      </Section>
    </>
  )
}
