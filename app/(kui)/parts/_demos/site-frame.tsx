import { FrameView } from "./_frame-view"
import { Section } from "./_section"

const BOX = {
  display: "block",
  border: "1px solid var(--border)",
  borderRadius: 8,
  background: "var(--background)",
} as const

export default function SiteFrameDemo() {
  return (
    <>
      <FrameView
        slug="site-frame"
        name="SiteFrame"
        note="영역 순서 header(로고 → 메뉴 → 도구 → 드로어) → main → footer. 메뉴는 1024부터 가로 링크, 아래는 드로어 · 예제 페이지 /screens/products"
      />
      <Section
        id="settings"
        title="보기 설정(settings) — 넓은 형태 · 팝오버 열림"
        note="헤더 아이콘 버튼 → 팝오버. 묶음마다 이름 · 무엇을 바꾸는지 · 선택지(넷까지 세그먼트 · 다섯부터 두 열 링크) · 값 설명. 선택지는 주소를 바꾸는 링크(기록을 더하지 않음 · 스크롤 그대로)"
      >
        <iframe
          src="/frame-demo/site-frame?shell=settings&open=settings"
          title="SiteFrame 보기 설정 데모 — 넓은 형태"
          data-testid="frame-settings"
          style={{ ...BOX, width: "100%", height: 640 }}
        />
      </Section>
      <Section
        id="settings-narrow"
        title="보기 설정 — 너비 360 · 메뉴 드로어 안"
      >
        <iframe
          src="/frame-demo/site-frame?shell=settings&open=drawer"
          title="SiteFrame 보기 설정 데모 — 너비 360"
          data-testid="frame-settings-narrow"
          style={{ ...BOX, width: 360, maxWidth: "100%", height: 760 }}
        />
      </Section>
    </>
  )
}
