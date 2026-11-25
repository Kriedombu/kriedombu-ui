import type { Metadata } from "next"

import { KitPage, KitSection } from "../_parts/kit-page"

export const metadata: Metadata = { title: "제목 글꼴 — 부품 견본" }

// 견본 — 제목 글꼴 슬롯(backlog 26 · B13). 기본 제목은 본문과 같은 Pretendard, 세리프는 변수(--font-serif)로만
// 이 화면만 세리프를 쓰므로 Noto Serif KR은 여기서만 내려받는다(app/layout.tsx · preload 끔)
const serifScope = {
  "--font-heading": "var(--font-serif)",
} as React.CSSProperties

function Specimen() {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-heading text-3xl leading-tight font-bold md:text-4xl">
        제목이 들어갈 자리 — 가나다라 0123
      </p>
      <p className="font-heading text-xl font-bold">작은 제목 자리</p>
      <p className="max-w-2xl text-muted">
        본문은 늘 Pretendard입니다. 제목만 슬롯(--font-heading)을 따라 바뀝니다.
      </p>
    </div>
  )
}

export default function TypeSamplePage() {
  return (
    <KitPage
      title="제목 글꼴 슬롯"
      lead='제목은 className="font-heading". 기본은 본문과 같은 Pretendard 하나 — 세리프 등은 변수로만 두고 프리셋이 고른다.'
      source="backlog 26 · B13"
    >
      <KitSection
        title="기본 — Pretendard"
        note="--font-heading: var(--font-sans). 표시용 글꼴(장식체 · 좁은 굵은 제목)은 넣지 않는다 — 사용자 판정."
      >
        <Specimen />
      </KitSection>

      <KitSection
        title="세리프로 바꾼 범위"
        note="감싼 요소에 --font-heading: var(--font-serif)만 준다(프리셋의 테마 범위가 하는 일). Noto Serif KR · next/font · preload 끔."
      >
        <div style={serifScope}>
          <Specimen />
        </div>
      </KitSection>
    </KitPage>
  )
}
