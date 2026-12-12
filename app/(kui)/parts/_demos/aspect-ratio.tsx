import { AspectRatio } from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { SHOTS } from "./_photos"

const W = (w: number) => ({ width: w, maxWidth: "100%" })
/** 템플릿이 자식 하나를 꽉 채운다(110) — 맞춤은 앱의 img가 고른다 */
const IMG = { display: "block", objectFit: "contain" } as const

/** 110 이미지 영역 비율 — 서버 컴포넌트로 그린다 */
export default function AspectRatioDemo() {
  return (
    <>
      <Section id="ratio" title="1:1 · 4:5 — 너비 200">
        <div className="demo-row">
          <div style={W(200)}>
            <AspectRatio data-testid="r11">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={SHOTS[0]} alt="박스" style={IMG} />
            </AspectRatio>
          </div>
          <div style={W(200)}>
            <AspectRatio data-testid="r45" ratio="4:5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={SHOTS[1]} alt="박스 옆면" style={IMG} />
            </AspectRatio>
          </div>
        </div>
      </Section>
      <Section id="ratio-more" title="2:3 · 3:4 · 4:3 · 16:9 — 너비 200">
        <div className="demo-row">
          {(["2:3", "3:4", "4:3", "16:9"] as const).map((r, i) => (
            <div key={r} style={W(200)}>
              <AspectRatio data-testid={`a-${r.replace(":", "-")}`} ratio={r}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SHOTS[i]} alt={`비율 ${r}`} style={IMG} />
              </AspectRatio>
            </div>
          ))}
        </div>
      </Section>
      <Section id="radius" title="radius — card · photo · none">
        <div className="demo-row">
          {(["card", "photo", "none"] as const).map((r) => (
            <div key={r} style={W(120)}>
              <AspectRatio data-testid={`rad-${r}`} radius={r}>
                <span />
              </AspectRatio>
            </div>
          ))}
        </div>
      </Section>
      <Section id="long" title="긴 글 자식 — 비율 그대로 · 잘림">
        <div className="demo-row">
          <div style={W(200)}>
            <AspectRatio data-testid="long">
              <p style={{ margin: 0, padding: 8 }}>
                {Array(5).fill(KO60).join(" ")}
              </p>
            </AspectRatio>
          </div>
        </div>
      </Section>
      <Section id="full" title="부모 너비를 꽉(부모 360 · 320 테스트)">
        <div style={{ maxWidth: 480 }}>
          <AspectRatio data-testid="full" ratio="4:5">
            <span />
          </AspectRatio>
        </div>
      </Section>
    </>
  )
}
