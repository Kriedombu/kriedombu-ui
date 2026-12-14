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
        title="보기 설정(settings)"
        note="헤더의 아이콘 버튼을 누르면 팝오버(좁으면 메뉴 드로어 안). 묶음마다 이름 · 무엇을 바꾸는지 · 선택지(넷까지 세그먼트 · 다섯부터 두 열 링크) · 값 설명. 선택지는 주소를 바꾸는 링크(기록을 더하지 않음 · 스크롤 그대로)"
      >
        <iframe
          src="/frame-demo/site-frame?shell=settings"
          title="SiteFrame 보기 설정 데모"
          data-testid="frame-settings"
          style={{ ...BOX, width: "100%", height: 560 }}
        />
      </Section>
    </>
  )
}
