"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button, Field, SplitPane } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const DOC = `<!doctype html><html lang="ko"><body style="font:14px sans-serif;margin:16px"><h1 style="font-size:16px">발주서</h1><p>${"골판지 상자 10묶음 · ".repeat(40)}</p></body></html>`

function Doc({ id }: { id: string }) {
  return (
    <div id={id} style={{ padding: 16, display: "grid", gap: 12 }}>
      <h3 style={{ margin: 0 }}>문서</h3>
      <iframe
        title="발주서 문서"
        tabIndex={-1}
        srcDoc={DOC}
        style={{
          width: "100%",
          height: 600,
          border: "1px solid var(--border)",
        }}
      />
      <p style={{ margin: 0, overflowWrap: "anywhere" }}>{KO60}</p>
    </div>
  )
}
function Panel({ id }: { id: string }) {
  return (
    <div id={id} style={{ padding: 16, display: "grid", gap: 12 }}>
      <h3 style={{ margin: 0 }}>검토</h3>
      <Field label="검토 메모" data-testid={`${id}-memo`} />
      <p style={{ margin: 0 }}>{EN60}</p>
    </div>
  )
}

export default function SplitPaneDemo() {
  // 앱이 기억한 너비 — 데모는 주소의 ratio로 흉내 낸다
  const remembered = Number(useSearchParams().get("ratio")) || undefined
  const [saved, setSaved] = useState<number | null>(null)
  const [narrow, setNarrow] = useState(false)
  return (
    <>
      <Section
        id="wide"
        title="문서 + 패널(부모 1200) — 처음 반반 · 끌어 너비 조절 · 앱이 너비를 기억"
      >
        <div
          style={{ height: 480, width: "min(1200px, 100%)" }}
          data-testid="wide-box"
        >
          <SplitPane
            data-testid="wide"
            defaultRatio={remembered}
            onRatioChange={setSaved}
          >
            <Doc id="wide-doc" />
            <Panel id="wide-panel" />
          </SplitPane>
        </div>
        <TestOut data-testid="saved">
          {saved === null ? "없음" : saved.toFixed(4)}
        </TestOut>
      </Section>
      <Section id="controlled" title="제어됨(ratio)">
        <div style={{ height: 240, width: "min(1000px, 100%)" }}>
          <SplitPane
            data-testid="controlled"
            ratio={0.3}
            label="목록과 상세 너비 조절"
          >
            <div style={{ padding: 16 }}>목록</div>
            <div style={{ padding: 16 }}>상세</div>
          </SplitPane>
        </div>
      </Section>
      <Section
        id="narrow"
        title="부모 768 → 767 — 위아래로 이어지기만(아래 고정 이동 버튼 그룹 없음 — W2 판정 3-1)"
      >
        <Button
          variant="outline"
          data-testid="toggle-narrow"
          onPress={() => setNarrow((v) => !v)}
        >
          부모 {narrow ? "768로" : "767로"}
        </Button>
        <div
          style={{ height: 480, width: `min(${narrow ? 767 : 768}px, 100%)` }}
          data-testid="narrow-box"
        >
          <SplitPane
            data-testid="narrow"
            sections={[
              { id: "n-doc", label: "문서" },
              { id: "n-panel", label: "검토" },
            ]}
          >
            <Doc id="n-doc" />
            <Panel id="n-panel" />
          </SplitPane>
        </div>
        <div style={{ height: 600 }} />
      </Section>
    </>
  )
}
