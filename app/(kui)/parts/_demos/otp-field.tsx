"use client"

import { useState } from "react"
import { flushSync } from "react-dom"
import { Button, OTPField } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function OTPFieldDemo() {
  const [v, setV] = useState("")
  const [log, setLog] = useState<string[]>([])
  const [done, setDone] = useState<string[]>([])
  const [sent, setSent] = useState(0)
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [early, setEarly] = useState("")
  const [calls, setCalls] = useState(0)
  return (
    <>
      <Section id="basic" title="기본">
        <form
          noValidate
          className="demo-col"
          data-testid="form"
          onSubmit={(e) => {
            e.preventDefault()
            setSent((n) => n + 1)
          }}
        >
          <OTPField
            data-testid="a"
            label="인증번호"
            name="code"
            isRequired
            description="문자로 받은 숫자 6자리입니다."
            value={v}
            onChange={(x) => {
              setV(x)
              setLog((l) => [...l, x])
            }}
            onComplete={(x) => setDone((d) => [...d, x])}
          />
          <OTPField data-testid="four" label="네 자리" maxLength={4} />
          <OTPField data-testid="aria" aria-label="라벨 없는 인증번호" />
        </form>
        <TestOut data-testid="log">{log.join("|")}</TestOut>
        <TestOut data-testid="done">{done.join("|")}</TestOut>
        <TestOut data-testid="sent">{sent}</TestOut>
      </Section>
      <Section id="check" title="확인 중 · 거절">
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 448 }}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setError("")
            setBusy(true)
            const reject = () => {
              flushSync(() => {
                setBusy(false)
                setError("인증번호가 맞지 않습니다.")
              })
              focusFirstError(form)
            }
            // 테스트가 거절하는 때를 정할 수 있다(window.__kuiHold) — 부하에서 0.6초가 테스트보다 먼저 끝나던 것
            const w = window as Window & {
              __kuiHold?: boolean
              __kuiReject?: () => void
            }
            if (w.__kuiHold) w.__kuiReject = reject
            else setTimeout(reject, 600)
          }}
        >
          <OTPField
            data-testid="check"
            label="인증번호"
            value={code}
            onChange={setCode}
            isPending={busy}
            errorMessage={error || undefined}
          />
          <div>
            <Button type="submit" isPending={busy} data-testid="go">
              확인
            </Button>
          </div>
        </form>
      </Section>
      <Section id="states" title="상태">
        <div style={COLS}>
          <OTPField data-testid="s-empty" label="빈 필드" />
          <OTPField data-testid="s-part" label="채움" defaultValue="123" />
          <OTPField
            data-testid="s-invalid"
            label="오류"
            defaultValue="123456"
            errorMessage="인증번호가 맞지 않습니다."
          />
          <OTPField
            data-testid="s-disabled"
            label="비활성"
            isDisabled
            defaultValue="123456"
          />
          <OTPField
            data-testid="s-disabled-invalid"
            label="비활성과 오류"
            isDisabled
            defaultValue="123456"
            errorMessage="인증번호가 맞지 않습니다."
          />
          <OTPField
            data-testid="s-pending"
            label="확인 중"
            isPending
            defaultValue="123456"
          />
        </div>
      </Section>
      <Section id="width" title="좁은 너비 · 긴 글">
        <div className="demo-col">
          {[256, 280, 288].map((w) => (
            <div key={w} style={{ width: w, maxWidth: "100%" }}>
              <OTPField
                data-testid={`w-${w}`}
                label={`너비 ${w}`}
                defaultValue="123456"
              />
            </div>
          ))}
          <OTPField data-testid="long" label={KO60} errorMessage={KO60} />
        </div>
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <OTPField
          data-testid="early"
          label="인증번호"
          value={early}
          onChange={(x) => {
            setEarly(x)
            setCalls((n) => n + 1)
          }}
        />
        <TestOut data-testid="early-out">{`${early}|${calls}`}</TestOut>
      </Section>
    </>
  )
}
