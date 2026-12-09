"use client"

import { useRef, useState } from "react"
import { Alert, Button, Field, FormFrame, SegmentedControl } from "kriedombu-ui"
import { fieldsOf, useReady, useSave, type SaveResult } from "kriedombu-ui/app"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

type Answer = "ok" | "warn" | "reject" | "fields" | "offline" | "500" | "move"
const ANSWERS = [
  { value: "ok", label: "성공" },
  { value: "warn", label: "성공 + 경고" },
  { value: "reject", label: "거절" },
  { value: "fields", label: "칸 오류" },
  { value: "offline", label: "끊김" },
  { value: "500", label: "500" },
  { value: "move", label: "다시 확인" },
]
const RESULTS: Record<Exclude<Answer, "offline">, SaveResult> = {
  ok: { ok: true },
  warn: {
    ok: true,
    warning: {
      title: "저장했습니다",
      detail: "변경 알림 메일은 보내지 못했습니다.",
    },
  },
  reject: {
    ok: false,
    problem: {
      title: "이미 쓰는 이메일입니다",
      detail: "다른 이메일을 입력해 주십시오.",
    },
  },
  fields: { ok: false, errors: { email: "쓸 수 없는 이메일입니다." } },
  500: {
    ok: false,
    problem: {
      title: "저장하지 못했습니다",
      detail: "잠시 뒤 다시 시도해 주십시오.",
    },
    isRetryable: true,
  },
  move: {
    ok: false,
    problem: { title: "다시 확인이 필요합니다", code: "RECHECK" },
  },
}
type Body = { name: string; email: string; memo: string }
const READY_LOOK = {
  display: "contents",
  // kui-allow overrides: 05 「105」 모양 그대로(aria-disabled)와 HeroUI .button[aria-disabled=true]의 0.5가 어긋남 — 견본은 그 자리만 --disabled-opacity: 1로 덮음
  "--disabled-opacity": 1,
} as React.CSSProperties

function SaveForm() {
  const ready = useReady()
  const form = useRef<HTMLFormElement>(null)
  const [answer, setAnswer] = useState<Answer>("ok")
  const [sent, setSent] = useState<string[]>([])
  const [refreshes, setRefreshes] = useState(0)
  const [moved, setMoved] = useState("")
  const save = useSave<Body>({
    send: async (body, key) => {
      setSent((l) => [...l, key])
      await new Promise((r) => setTimeout(r, 400))
      if (answer === "offline") throw new Error("offline")
      return RESULTS[answer]
    },
    doneMessage: "저장했습니다",
    failed: {
      title: "연결이 끊겼습니다",
      detail: "연결을 확인한 뒤 다시 시도해 주십시오.",
    },
    refresh: () => setRefreshes((n) => n + 1),
    onReject: (p) => {
      if (p.code !== "RECHECK") return
      setMoved(p.code)
      return true
    },
  })
  const read = (errs: Record<string, string>): Body => {
    const f = fieldsOf(form.current!)
    const body = { name: f("name"), email: f("email"), memo: f("memo") }
    if (!body.name) errs.name = "상호를 입력해 주십시오"
    if (!body.email) errs.email = "이메일을 입력해 주십시오"
    if (!body.memo) errs.memo = "요청 사항을 입력해 주십시오"
    return body
  }
  return (
    <div className="demo-col">
      <SegmentedControl
        data-testid="answer"
        aria-label="서버의 답"
        options={ANSWERS}
        value={answer}
        onChange={(v) => v && setAnswer(v as Answer)}
      />
      <FormFrame
        ref={form}
        data-testid="form"
        aria-label="거래처 정보"
        notice={
          save.result && (
            <Alert
              data-testid="notice"
              tone={save.result.tone}
              title={save.result.title}
              description={save.result.text}
              live={save.result.tone === "danger" ? "alert" : "status"}
            />
          )
        }
        onSubmit={(e) => {
          e.preventDefault()
          void save.run(form.current, read)
        }}
        actions={
          <>
            {/* 붙기 전 — 꺼진 기본 제출 단추가 Enter의 암묵 제출을 막고, 보이는 단추는 type=button(모양 그대로 · aria-disabled) */}
            {!ready && <button type="submit" disabled hidden />}
            {/* HeroUI는 aria-disabled 단추를 --disabled-opacity로 흐린다 — 붙기 전 막기는 모양 그대로(05 60·70-21)라 이 자리에서만 1로 */}
            <span style={READY_LOOK}>
              <Button
                type={ready ? "submit" : "button"}
                aria-disabled={ready ? undefined : true}
                isPending={save.isPending}
                data-testid="save"
              >
                저장
              </Button>
            </span>
          </>
        }
      >
        <Field
          label="상호"
          name="name"
          isRequired
          errorMessage={save.errors.name}
          data-testid="name"
        />
        <Field
          label="이메일"
          name="email"
          type="email"
          isRequired
          errorMessage={save.errors.email}
          data-testid="email"
        />
        <Field
          label="요청 사항"
          name="memo"
          isRequired
          errorMessage={save.errors.memo}
          data-testid="memo"
        />
      </FormFrame>
      <p>
        붙음 <TestOut data-testid="ready">{String(ready)}</TestOut> · 보낸 키{" "}
        <TestOut data-testid="sent">{sent.join(" ")}</TestOut> · 새로 받기{" "}
        <TestOut data-testid="refreshes">{refreshes}</TestOut> · 옮김{" "}
        <TestOut data-testid="moved">{moved}</TestOut>
      </p>
    </div>
  )
}

/** fieldsOf — 앞뒤 빈칸을 떼고, 없는 이름은 빈 글 */
function Fields() {
  const form = useRef<HTMLFormElement>(null)
  const [out, setOut] = useState("")
  return (
    <form ref={form} className="demo-row" onSubmit={(e) => e.preventDefault()}>
      <Field label="상품" name="product" defaultValue="  원두  " />
      <Button
        variant="outline"
        data-testid="read"
        onPress={() => {
          const f = fieldsOf(form.current!)
          setOut(`${f("product")}|${f("missing")}`)
        }}
      >
        값 읽기
      </Button>
      <TestOut data-testid="fields-out">{out}</TestOut>
    </form>
  )
}

export default function SaveFormDemo() {
  return (
    <>
      <Section
        id="save"
        title="저장 폼 — 하이드레이션 전 막기 · 검사 · 한 시도 한 키 · 결과"
      >
        <SaveForm />
      </Section>
      <Section id="fields" title="폼 값 읽기">
        <Fields />
      </Section>
    </>
  )
}
