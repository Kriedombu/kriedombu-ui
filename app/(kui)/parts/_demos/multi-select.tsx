"use client"

import { useState } from "react"
import { Button, MultiSelect, Scope } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EchoForm } from "./_echo-form"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const STATE = [
  { value: "wait", label: "승인 대기" },
  { value: "ready", label: "출고 준비" },
  { value: "ship", label: "배송 중" },
  { value: "done", label: "배송 완료" },
  { value: "hold", label: "보류", isDisabled: true },
  { value: "cancel", label: "취소" },
]

export default function MultiSelectDemo() {
  const [v, setV] = useState<string[]>([])
  const [n, setN] = useState(0)
  const [must, setMust] = useState<string[]>([])
  const [err, setErr] = useState(false)
  return (
    <>
      <Section id="base" title="빈 값에서 시작">
        <MultiSelect
          data-testid="base"
          label="상태(여러 개)"
          options={STATE}
          value={v}
          onChange={(x) => {
            setV(x)
            setN((c) => c + 1)
          }}
        />
        <div className="demo-row">
          <TestOut data-testid="base-value">{v.join(",")}</TestOut>
          <TestOut data-testid="base-count">{n}</TestOut>
          <Button variant="outline" data-testid="after">
            다음 필드
          </Button>
        </div>
      </Section>
      <Section id="narrow" title="좁은 필드 — 말줄임과 툴팁">
        <div className="demo-box" style={{ width: 160, maxWidth: "100%" }}>
          <MultiSelect
            data-testid="cut"
            label="상태"
            defaultValue={["wait", "ready", "ship", "done", "cancel"]}
            options={STATE}
          />
          <MultiSelect
            data-testid="fits"
            label="상태 하나"
            defaultValue={["wait"]}
            options={STATE}
          />
        </div>
      </Section>
      <Section id="format" title="필드에 보일 글을 앱이 정함">
        <div className="demo-box" style={{ width: 240, maxWidth: "100%" }}>
          <MultiSelect
            data-testid="format"
            label="상태"
            defaultValue={["wait", "ready", "ship"]}
            formatValue={(x) => `${x.length}개 선택`}
            options={STATE}
          />
        </div>
      </Section>
      <Section id="required" title="필수 · 거절">
        <form
          noValidate
          className="demo-col"
          data-testid="req-form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setErr(!must.length)
            if (!must.length) requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <MultiSelect
            data-testid="req"
            label="받을 상태"
            isRequired
            options={STATE}
            value={must}
            onChange={(x) => {
              setMust(x)
              setErr(false)
            }}
            description="하나 이상 선택합니다."
            errorMessage={err && "상태를 선택해 주십시오."}
          />
          <div className="demo-row">
            <Button type="submit">저장</Button>
          </div>
        </form>
      </Section>
      <Section id="states" title="읽기 전용 · 저장 중 · 비활성 · 주의 · 빈 값">
        <div className="demo-col">
          <MultiSelect
            data-testid="ro"
            label="읽기 전용"
            isReadOnly
            defaultValue={["wait"]}
            options={STATE}
          />
          <MultiSelect
            data-testid="pend"
            label="저장 중"
            isPending
            defaultValue={["wait"]}
            options={STATE}
          />
          <MultiSelect
            data-testid="dis"
            label="비활성"
            isDisabled
            description="관리자만 바꿉니다."
            defaultValue={["wait"]}
            options={STATE}
          />
          <MultiSelect
            label="주의"
            warningMessage="알림이 많아질 수 있습니다."
            defaultValue={["wait", "ship"]}
            options={STATE}
          />
          <MultiSelect data-testid="none" label="보기 없음" options={[]} />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <MultiSelect
          data-testid="long"
          label={KO60}
          defaultValue={["ko", "en"]}
          options={[
            { value: "ko", label: KO60 },
            { value: "en", label: EN60 },
          ]}
          errorMessage={KO60}
        />
      </Section>
      <Section id="scope" title="스코프의 밀도를 물려받는 패널">
        <Scope density="roomy">
          <MultiSelect data-testid="roomy" label="넉넉" options={STATE} />
        </Scope>
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <MultiSelect
            data-testid="f"
            label="상태"
            name="state"
            defaultValue={["wait"]}
            options={STATE}
          />
        </EchoForm>
        <EchoForm id="echo-action" isAction>
          <MultiSelect
            label="상태(폼 동작)"
            name="state"
            defaultValue={["ship", "done"]}
            options={STATE}
          />
        </EchoForm>
      </Section>
    </>
  )
}
