"use client"

import { useState } from "react"
import { PrevNext } from "kriedombu-ui"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

export default function PrevNextDemo() {
  const [log, setLog] = useState<number[]>([])
  const [ctl, setCtl] = useState(11)
  return (
    <>
      <Section id="buttons" title="버튼 방식(onChange)">
        <PrevNext
          data-testid="pn"
          total={12}
          defaultValue={3}
          onChange={(v) => setLog((l) => [...l, v])}
        />
        <TestOut data-testid="log">{log.join(",")}</TestOut>
      </Section>
      <Section id="sample" title="시안 120과 같은 값 — 버튼 방식 12 / 60">
        <PrevNext data-testid="sample-mid" total={60} defaultValue={12} />
      </Section>
      <Section id="end" title="끝 가까이(조절됨)">
        <PrevNext data-testid="end" total={12} value={ctl} onChange={setCtl} />
        <PrevNext data-testid="first" total={12} defaultValue={2} />
      </Section>
      <Section id="links" title="링크 방식">
        <PrevNext
          data-testid="link-first"
          total={60}
          value={1}
          prevHref={null}
          nextHref="/parts/prev-next?i=2"
        />
        <PrevNext
          data-testid="link-mid"
          total={60}
          value={12}
          prevHref="/parts/prev-next?i=11"
          nextHref="/parts/prev-next?i=13"
        />
      </Section>
      <Section id="edges" title="전체 0 · 범위 밖 · 하나뿐">
        <div data-testid="zero-box">
          <PrevNext total={0} />
        </div>
        <PrevNext data-testid="over" total={12} value={13} />
        <PrevNext data-testid="one" total={1} />
        <div data-testid="w320" style={{ width: "min(320px, 100%)" }}>
          <PrevNext data-testid="narrow" total={1200} defaultValue={999} />
        </div>
      </Section>
    </>
  )
}
