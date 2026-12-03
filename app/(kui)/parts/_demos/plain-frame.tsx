import { FrameView } from "./_frame-view"

export default function PlainFrameDemo() {
  return (
    <FrameView
      slug="plain-frame"
      name="PlainFrame"
      note="영역 main 하나(머리글 · 옆 막대 없음). 안에는 FocusPage나 ErrorState page · 황금 페이지 /screens/login · /screens/notice"
    />
  )
}
