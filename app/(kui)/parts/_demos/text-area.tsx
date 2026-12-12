"use client"

import { useState } from "react"
import { Button, TextArea } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS } from "./_cols"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const LONG = Array.from({ length: 12 }, (_, i) => `${i + 1}번째 줄입니다.`)
const STATES = [
  ["plain", {}],
  ["invalid", { errorMessage: "사유를 입력해 주십시오." }],
  ["warning", { warningMessage: "원문에서 근거를 찾지 못했습니다" }],
  ["readonly", { isReadOnly: true }],
  ["disabled", { isDisabled: true }],
  ["pending", { isPending: true }],
  [
    "invalid-warning",
    { errorMessage: "오류 글입니다.", warningMessage: "주의 글입니다." },
  ],
  ["invalid-readonly", { errorMessage: "오류 글입니다.", isReadOnly: true }],
  ["warning-readonly", { warningMessage: "주의 글입니다.", isReadOnly: true }],
  ["disabled-invalid", { errorMessage: "오류 글입니다.", isDisabled: true }],
] as const

export default function TextAreaDemo() {
  const [memo, setMemo] = useState("")
  const [grow, setGrow] = useState("")
  const [early, setEarly] = useState("")
  const [calls, setCalls] = useState(0)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(0)
  const [busy, setBusy] = useState(false)
  const [reject, setReject] = useState("")
  return (
    <>
      <Section id="basic" title="기본">
        <form
          style={COLS}
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            setSent((n) => n + 1)
          }}
        >
          <TextArea
            data-testid="memo"
            label="요청 사항"
            placeholder="배송 기사님께 전할 말을 적어 주십시오."
            description="송장에 인쇄됩니다."
            value={memo}
            onChange={setMemo}
          />
          <TextArea data-testid="two" label="두 줄" rows={2} />
          <TextArea data-testid="next" label="다음 필드" rows={2} />
          <button type="submit" hidden />
        </form>
        <TestOut data-testid="memo-out">{JSON.stringify(memo)}</TestOut>
        <TestOut data-testid="sent">{sent}</TestOut>
      </Section>
      <Section id="grow" title="글에 맞춰 자람">
        <div style={{ maxWidth: 448 }} className="demo-col">
          <TextArea
            data-testid="grow"
            label="주소"
            rows={1}
            autoGrow
            value={grow}
            onChange={setGrow}
          />
          <TextArea
            data-testid="grow3"
            label="세 줄에서 자람"
            rows={3}
            autoGrow
            defaultValue={LONG.slice(0, 4).join("\n")}
          />
          <TextArea
            data-testid="grow-count"
            label="한 줄 소개"
            rows={1}
            autoGrow
            showCount
            countMax={30}
            defaultValue="짧은 글"
          />
          {/* 53r의 보기 값 — 높이 식이 같다 */}
          <p
            data-testid="read"
            style={{
              boxSizing: "border-box",
              minHeight: "var(--kui-i-h)",
              margin: 0,
              border: "1px solid transparent",
              padding:
                "calc((var(--kui-i-h) - var(--kui-i-lh)) / 2 - 1px) var(--kui-i-px)",
              fontSize: "var(--kui-i-fs)",
              lineHeight: "var(--kui-i-lh)",
              whiteSpace: "pre-wrap",
              wordBreak: "keep-all",
              overflowWrap: "anywhere",
            }}
          >
            {grow || " "}
          </p>
        </div>
      </Section>
      <Section id="states" title="상태와 겹침">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <TextArea
              key={id}
              data-testid={`s-${id}`}
              label={`필드 ${id}`}
              defaultValue={LONG.join("\n")}
              {...p}
            />
          ))}
        </div>
      </Section>
      <Section id="submit" title="필수 · 저장 중 · 거절">
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 448 }}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const v = String(new FormData(form).get("reason") ?? "")
            setReject("")
            if (!v.trim()) {
              setError("사유를 입력해 주십시오")
              requestAnimationFrame(() => focusFirstError(form))
              return
            }
            setError("")
            setBusy(true)
            setTimeout(() => {
              setBusy(false)
              setReject("저장하지 못했습니다")
            }, 500)
          }}
        >
          <TextArea
            data-testid="reason"
            label="사유"
            name="reason"
            rows={2}
            isRequired
            isPending={busy}
            errorMessage={error || undefined}
          />
          <div>
            <Button type="submit" isPending={busy} data-testid="save">
              저장
            </Button>
          </div>
          <TestOut data-testid="reject">{reject}</TestOut>
        </form>
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <TextArea
          data-testid="early"
          label="메모"
          rows={1}
          autoGrow
          value={early}
          onChange={(v) => {
            setEarly(v)
            setCalls((n) => n + 1)
          }}
        />
        <TestOut data-testid="early-out">
          {JSON.stringify([early, calls])}
        </TestOut>
      </Section>
      <Section id="long" title="긴 글">
        <div style={COLS}>
          <TextArea data-testid="long-ko" label={KO60} defaultValue={KO60} />
          <TextArea
            data-testid="long-en"
            label={EN60}
            defaultValue={EN60}
            errorMessage={EN60}
          />
        </div>
      </Section>
    </>
  )
}
