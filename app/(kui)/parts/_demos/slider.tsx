"use client"

import { useState } from "react"
import { AmountInput, Slider } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function SliderDemo() {
  const [v, setV] = useState(40)
  const [ends, setEnds] = useState<number[]>([])
  const [both, setBoth] = useState(30)
  return (
    <>
      <Section id="basic" title="기본">
        <form
          className="demo-col"
          style={{ maxWidth: 448 }}
          data-testid="form"
          onSubmit={(e) => e.preventDefault()}
        >
          <Slider
            data-testid="a"
            label="만족도"
            name="score"
            description="0점에서 100점 사이입니다."
            formatValue={(n) => `${n}점`}
            value={v}
            onChange={setV}
            onChangeEnd={(n) => setEnds((e) => [...e, n])}
          />
          <Slider
            data-testid="five"
            label="다섯씩"
            step={5}
            defaultValue={40}
          />
          <Slider
            data-testid="money"
            label="예산"
            maxValue={2000000}
            defaultValue={1234567}
          />
          <Slider data-testid="zero" label="0" defaultValue={0} />
          <Slider data-testid="full" label="끝" defaultValue={100} />
          <Slider
            data-testid="over"
            label="범위 밖 · 단위 밖"
            step={5}
            defaultValue={147}
          />
          <Slider data-testid="aria" aria-label="라벨 없는 막대" />
        </form>
        <TestOut data-testid="v">{v}</TestOut>
        <TestOut data-testid="ends">{ends.join("|")}</TestOut>
      </Section>
      <Section id="states" title="상태">
        <div className="demo-col" style={{ maxWidth: 448 }}>
          <Slider
            data-testid="dis"
            label="비활성"
            isDisabled
            defaultValue={40}
            description="쓸 수 없습니다."
          />
          <Slider
            data-testid="pend"
            label="저장 중"
            isPending
            defaultValue={40}
          />
        </div>
      </Section>
      <Section id="with" title="값 필드(15)와 함께">
        <div className="demo-col" style={{ maxWidth: 448 }}>
          <Slider
            data-testid="with"
            label="할인율"
            formatValue={(n) => `${n}%`}
            value={both}
            onChange={setBoth}
          />
          <AmountInput
            data-testid="amount"
            label="할인율 값"
            unit="%"
            value={both}
            onChange={(n) => setBoth(n && n <= 100 ? n : 0)}
          />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <Slider
          data-testid="long"
          label={KO60}
          formatValue={() => EN60}
          defaultValue={50}
        />
      </Section>
    </>
  )
}
