import { FrameView } from "./_frame-view"

export default function AdminFrameDemo() {
  return (
    <FrameView
      slug="admin-frame"
      name="AdminFrame"
      note="영역 순서 nav(로고 · 메뉴 · 사람) → bar(메뉴 단추 · 접기 · 지금 위치 · 모드) → main. 셸 칸 768 아래는 메뉴 단추 + 서랍 · 황금 페이지 /screens/admin"
    />
  )
}
