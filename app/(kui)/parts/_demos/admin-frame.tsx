import { FrameView } from "./_frame-view"

export default function AdminFrameDemo() {
  return (
    <FrameView
      slug="admin-frame"
      name="AdminFrame"
      note="영역 순서 nav(로고 · 메뉴 · 사람) → bar(메뉴 버튼 · 접기 · 지금 위치 · 모드) → main. 셸 영역 768 아래는 메뉴 버튼 + 드로어 · 예제 페이지 /screens/admin"
    />
  )
}
