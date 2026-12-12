"use client"

import { AnchorNav, Button, Shell, StickyHeader } from "kriedombu-ui"

import { Section } from "./_section"

const PARTS = [
  { id: "company", label: "회사" },
  { id: "person", label: "담당자" },
  { id: "password", label: "비밀번호" },
  { id: "delivery", label: "배송" },
]
const EIGHT = [
  ...PARTS,
  { id: "tax", label: "세금계산서" },
  { id: "notice", label: "알림 받기" },
  { id: "leave", label: "탈퇴" },
  { id: "etc", label: "그 밖의 설정" },
]

export default function AnchorNavDemo() {
  return (
    <Shell>
      <StickyHeader data-testid="header">
        <strong data-slot="demo-brand">크리돔부</strong>
      </StickyHeader>
      <Section id="nav" title="바로가기">
        <AnchorNav data-testid="nav" label="설정 바로가기" items={PARTS} />
        <AnchorNav
          data-testid="sample-three"
          label="설정 앞 셋 바로가기(데모 78과 같은 셋)"
          items={PARTS.slice(0, 3)}
        />
        <div className="demo-box" style={{ maxWidth: 320 }}>
          <AnchorNav
            data-testid="eight"
            label="설정 전체 바로가기"
            items={EIGHT}
          />
        </div>
      </Section>
      {PARTS.map((p) => (
        <section key={p.id} aria-labelledby={p.id} style={{ minHeight: 700 }}>
          <h2 id={p.id} data-testid={`h-${p.id}`}>
            {p.label}
          </h2>
          <p>{p.label} 섹션의 내용입니다.</p>
          <Button variant="outline" data-testid={`btn-${p.id}`}>
            {p.label} 수정
          </Button>
        </section>
      ))}
      <section aria-label="제목이 아닌 구역" style={{ minHeight: 400 }}>
        <div id="plain" tabIndex={-1} data-testid="plain">
          제목이 아닌 구역(앱이 tabIndex를 줌)
        </div>
      </section>
    </Shell>
  )
}
