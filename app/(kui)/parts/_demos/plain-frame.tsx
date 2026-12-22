import { FrameView } from "./_frame-view"
import { Section } from "./_section"

export default function PlainFrameDemo() {
  return (
    <>
      <FrameView
        slug="plain-frame"
        name="PlainFrame"
        note="영역 main 하나(헤더 · 사이드바 없음). 안에는 FocusPage나 ErrorState page · 예제 페이지 /screens/login · /screens/notice"
      />
      <Section
        id="footer"
        title="PlainFrame — 바닥(footer): 바닥 줄 + 데모 밴드"
        note="고정 크기 화면(키오스크 · 데모)의 아래 줄. 짧은 화면에서도 화면 아래 끝 · 긴 화면은 내용 뒤 · 밴드는 칸 끝까지"
      >
        <iframe
          src="/frame-demo/plain-frame?body=footer"
          title="PlainFrame 데모 — 바닥"
          data-testid="frame-footer"
          style={{
            display: "block",
            width: "100%",
            height: 560,
            border: "1px solid var(--border)",
            borderRadius: 8,
            background: "var(--background)",
          }}
        />
      </Section>
    </>
  )
}
