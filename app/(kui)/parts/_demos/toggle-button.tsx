"use client"

import { useState } from "react"
import { Bold, Italic } from "lucide-react"
import { ToggleButton } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function ToggleButtonDemo() {
  const [log, setLog] = useState<string[]>([])
  const [on, setOn] = useState(false)
  const [tries, setTries] = useState(0)
  return (
    <>
      <Section id="basic" title="켜짐 · 꺼짐">
        <div className="demo-row">
          <ToggleButton defaultSelected data-testid="on">
            굵게
          </ToggleButton>
          <ToggleButton
            data-testid="off"
            onChange={(v) => setLog((l) => [...l, String(v)])}
          >
            기울임
          </ToggleButton>
          <ToggleButton startIcon={<Bold />} data-testid="icon-text">
            강조
          </ToggleButton>
          <TestOut data-testid="log">{log.join(",")}</TestOut>
        </div>
      </Section>
      <Section id="control" title="제어됨">
        <div className="demo-row">
          <ToggleButton
            isSelected={on}
            onChange={setOn}
            data-testid="controlled"
          >
            취소선
          </ToggleButton>
          <ToggleButton
            isSelected={false}
            onChange={() => setTries((n) => n + 1)}
            data-testid="stuck"
          >
            밑줄
          </ToggleButton>
          <TestOut data-testid="tries">{tries}</TestOut>
        </div>
      </Section>
      <Section id="icon-only" title="아이콘만">
        <div className="demo-row">
          <ToggleButton isIconOnly label="굵게" data-testid="icon">
            <Bold />
          </ToggleButton>
          <ToggleButton isIconOnly label="기울임" defaultSelected>
            <Italic />
          </ToggleButton>
        </div>
      </Section>
      <Section id="disabled" title="비활성">
        <div className="demo-row">
          <ToggleButton
            isDisabled
            data-testid="disabled"
            onChange={() => setTries((n) => n + 100)}
          >
            굵게
          </ToggleButton>
          <ToggleButton isDisabled defaultSelected>
            기울임
          </ToggleButton>
          <ToggleButton isDisabled isIconOnly label="밑줄">
            <Italic />
          </ToggleButton>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <div>
            <ToggleButton defaultSelected>{KO60}</ToggleButton>
          </div>
          <div>
            <ToggleButton>{EN60}</ToggleButton>
          </div>
        </div>
      </Section>
    </>
  )
}
