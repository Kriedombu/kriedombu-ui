import { FrameView } from "./_frame-view"

export default function PlainFrameDemo() {
  return (
    <FrameView
      slug="plain-frame"
      name="PlainFrame"
      note="영역 main 하나(헤더 · 사이드바 없음). 안에는 FocusPage나 ErrorState page · 예제 페이지 /screens/login · /screens/notice"
    />
  )
}
