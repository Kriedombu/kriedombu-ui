"use client"

import { useState } from "react"
import { Button, Field, PasswordField } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS } from "./_cols"
import { EN60, Section } from "./_section"
import { TestOut } from "./_test-out"

const STATES = [
  ["plain", {}],
  ["invalid", { errorMessage: "비밀번호가 맞지 않습니다." }],
  ["warning", { warningMessage: "곧 만료됩니다." }],
  ["readonly", { isReadOnly: true }],
  ["disabled", { isDisabled: true }],
  ["pending", { isPending: true }],
  [
    "invalid-warning",
    { errorMessage: "오류 글입니다.", warningMessage: "주의 글입니다." },
  ],
  ["invalid-readonly", { errorMessage: "오류 글입니다.", isReadOnly: true }],
  ["disabled-invalid", { errorMessage: "오류 글입니다.", isDisabled: true }],
] as const

export default function PasswordFieldDemo() {
  const [pw, setPw] = useState("secret12")
  const [changes, setChanges] = useState(0)
  const [early, setEarly] = useState("")
  const [calls, setCalls] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [failed, setFailed] = useState("")
  const [sent, setSent] = useState(0)
  const [login, setLogin] = useState("")
  return (
    <>
      <Section id="basic" title="기본">
        <form
          noValidate
          style={{ maxWidth: 448 }}
          onSubmit={(e) => {
            e.preventDefault()
            setSent((n) => n + 1)
          }}
        >
          <PasswordField
            data-testid="pw"
            label="비밀번호"
            autoComplete="current-password"
            description="영문과 숫자를 섞어 8자 이상입니다."
            value={pw}
            onChange={(v) => {
              setPw(v)
              setChanges((n) => n + 1)
            }}
          />
        </form>
        <TestOut data-testid="out">{`${pw}|${changes}|${sent}`}</TestOut>
      </Section>
      <Section id="login" title="로그인(처리 중 · 실패)">
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 400 }}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setFailed("")
            if (!login) {
              setError("비밀번호를 입력해 주십시오")
              requestAnimationFrame(() => focusFirstError(form))
              return
            }
            setError("")
            setBusy(true)
            setTimeout(() => {
              setBusy(false)
              setFailed("이메일 또는 비밀번호가 맞지 않습니다.")
            }, 600)
          }}
        >
          <div aria-live="polite" data-testid="failed">
            {failed}
          </div>
          <Field
            label="이메일"
            type="email"
            autoComplete="username"
            hideRequiredMark
            isRequired
            isDisabled={busy}
            defaultValue="a@b.kr"
          />
          <PasswordField
            data-testid="login"
            label="비밀번호"
            autoComplete="current-password"
            isRequired
            hideRequiredMark
            isDisabled={busy}
            value={login}
            onChange={setLogin}
            errorMessage={error || undefined}
          />
          <Button type="submit" fullWidth isPending={busy} data-testid="go">
            로그인
          </Button>
        </form>
      </Section>
      <Section id="two" title="한 폼에 둘">
        <form className="demo-col" style={{ maxWidth: 448 }} noValidate>
          <PasswordField
            data-testid="new"
            label="새 비밀번호"
            autoComplete="new-password"
          />
          <PasswordField
            data-testid="again"
            label="새 비밀번호 확인"
            autoComplete="new-password"
          />
        </form>
      </Section>
      <Section id="states" title="상태와 겹침">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <PasswordField
              key={id}
              data-testid={`s-${id}`}
              label={`비밀번호 ${id}`}
              autoComplete="current-password"
              defaultValue="secret12"
              {...p}
            />
          ))}
        </div>
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <PasswordField
          data-testid="early"
          label="비밀번호"
          autoComplete="current-password"
          value={early}
          onChange={(v) => {
            setEarly(v)
            setCalls((n) => n + 1)
          }}
        />
        <TestOut data-testid="early-out">{`${early}|${calls}`}</TestOut>
      </Section>
      <Section id="long" title="긴 비밀번호">
        <PasswordField
          data-testid="long"
          label="비밀번호"
          autoComplete="current-password"
          defaultValue={EN60}
        />
      </Section>
    </>
  )
}
