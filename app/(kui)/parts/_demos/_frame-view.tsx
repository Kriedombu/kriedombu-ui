// 셸 틀 견본 — 셸 틀은 main을 그리므로 부품 쪽(main 안)에 바로 두지 않고 /frame-demo/<slug>를 iframe으로 보인다(main 하나 · 4.9)
// 넓은 꼴(칸 폭 그대로)과 좁은 꼴(360 — 메뉴 단추 · 서랍) 두 절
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
      <Section id="wide" title={`${name} — 넓은 꼴`} note={note}>
        <iframe
          src={src}
          title={`${name} 견본 — 넓은 꼴`}
          data-testid="frame-wide"
          style={{ ...BOX, width: "100%", height: 560 }}
        />
      </Section>
      <Section id="narrow" title={`${name} — 폭 360`}>
        <iframe
          src={src}
          title={`${name} 견본 — 폭 360`}
          data-testid="frame-narrow"
          style={{ ...BOX, width: 360, maxWidth: "100%", height: 640 }}
        />
      </Section>
    </>
  )
}
