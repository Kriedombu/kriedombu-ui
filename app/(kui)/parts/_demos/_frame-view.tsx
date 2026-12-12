// 셸 템플릿 데모 — 셸 템플릿은 main을 그리므로 컴포넌트 페이지(main 안)에 바로 두지 않고 /frame-demo/<slug>를 iframe으로 보인다(main 하나 · 4.9)
// 넓은 형태(영역 너비 그대로)와 좁은 형태(360 — 메뉴 버튼 · 드로어) 두 섹션
import { Section } from "./_section"

const BOX = {
  display: "block",
  border: "1px solid var(--border)",
  borderRadius: 8,
  background: "var(--background)",
} as const

export function FrameView({
  slug,
  name,
  note,
}: {
  slug: "site-frame" | "admin-frame" | "plain-frame"
  name: string
  note: string
}) {
  const src = `/frame-demo/${slug}`
  return (
    <>
      <Section id="wide" title={`${name} — 넓은 형태`} note={note}>
        <iframe
          src={src}
          title={`${name} 데모 — 넓은 형태`}
          data-testid="frame-wide"
          style={{ ...BOX, width: "100%", height: 560 }}
        />
      </Section>
      <Section id="narrow" title={`${name} — 너비 360`}>
        <iframe
          src={src}
          title={`${name} 데모 — 너비 360`}
          data-testid="frame-narrow"
          style={{ ...BOX, width: 360, maxWidth: "100%", height: 640 }}
        />
      </Section>
    </>
  )
}
