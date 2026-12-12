import { FrameView } from "./_frame-view"

export default function SiteFrameDemo() {
  return (
    <FrameView
      slug="site-frame"
      name="SiteFrame"
      note="영역 순서 header(로고 → 메뉴 → 도구 → 드로어) → main → footer. 메뉴는 1024부터 가로 링크, 아래는 드로어 · 예제 페이지 /screens/products"
    />
  )
}
