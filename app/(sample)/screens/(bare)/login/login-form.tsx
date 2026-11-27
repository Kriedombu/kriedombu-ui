"use client"

// 화면6 폼 — 48 판 하나: 제목(--t) · 설명(--x) · 65 알림(폼 위, 실패 때) · 13 메일 · 24 비밀번호(보기) · 28 유지 · 1 주 단추(꽉 참) · 안내 글
// 빈 칸과 형식은 제출할 때 → 첫 오류 칸 초점. 실패하면 폼 위 알림(남은 시도) + 두 칸 오류 + 첫 칸 초점. 처리 중에는 칸과 단추가 잠긴다.
// 붙기 전에 적은 글과 유지 체크는 붙은 직후 받는다(값을 DOM에서 읽음). 붙기 전 제출은 아무 일도 하지 않는다(method="dialog").
// 들어간 뒤 뒤로 가기가 로그인으로 돌아오지 않게 replace. 별표 없음. 잠김 · 막힌 계정도 단추를 막지 않고 누르면 알림(05 60·70-27)
import { useRef, useState, useSyncExternalStore } from "react"
import { flushSync } from "react-dom"
import { useRouter } from "next/navigation"
import {
  Alert,
  Button,
  ButtonLink,
  Checkbox,
  Field,
  Panel,
  PasswordField,
  focusFirstError,
  notify,
  useAttemptKey,
} from "kriedombu-ui"

import { EN60 } from "@/lib/screens/copy"
import { isRetryable } from "@/lib/screens/result"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { ScreenState } from "@/lib/screens/types"

import { AutoSubmit } from "../../../_sample/auto-submit"

const c = screenCopy.login
/** 붙기 전에 누른 「로그인 유지」 — 이 모듈이 읽히는 때(붙기 전)의 DOM 값. 붙은 직후 받는다(명세 70 화면6 동작) */
const noop = () => () => {}
const keptBefore =
  typeof document !== "undefined" &&
  Boolean(
    document.querySelector<HTMLInputElement>(
      '[data-testid="login-form"] input[name="keep"]'
    )?.checked
  )
type Notice = {
  tone: "danger" | "warning" | "success"
  title: string
  text?: string
  link?: boolean
}

export function LoginForm({
  state,
  next,
  layout,
}: {
  state: ScreenState | null
  next: string | null
  layout: "center" | "split"
}) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)
  const attempt = useAttemptKey()
  const [busy, setBusy] = useState(state === "loading")
  // 서버 그림은 꺼짐, 붙은 뒤 바로 붙기 전 값으로(같은 그림 안에서 다시 그림 — 붙임이 어긋나지 않음)
  const kept = useSyncExternalStore(
    noop,
    () => keptBefore,
    () => false
  )
  const [own, setKeep] = useState<boolean | null>(null)
  const keep = own ?? kept
  // 같은 일(task) 안의 두 번째 제출도 막는다
  const running = useRef(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState<Notice | null>(
    state === "success"
      ? { tone: "success", title: c.done, link: true }
      : state === "warn"
        ? {
            tone: "warning",
            title: c.warn.title,
            text: c.warn.detail,
            link: true,
          }
        : null
  )
  const forced =
    state === "reject" ||
    state === "forbidden" ||
    state === "error" ||
    state === "long"
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy || running.current) return
    const f = new FormData(form.current!)
    const email = String(f.get("email") ?? "").trim()
    const password = String(f.get("password") ?? "")
    const keep = f.get("keep") === "on"
    const errs: Record<string, string> = {}
    if (!email) errs.email = c.errors.email
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = c.errors.emailFormat
    if (!password) errs.password = c.errors.password
    setNotice(null)
    if (Object.keys(errs).length) {
      flushSync(() => setErrors(errs))
      focusFirstError(form.current)
      return
    }
    setErrors({})
    running.current = true
    setBusy(true)
    const body = { email, password, keep }
    let status = 0
    let data: {
      next?: string
      warning?: { title: string; detail?: string }
      title?: string
      detail?: string
      errors?: Record<string, string>
    } = {}
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "Idempotency-Key": attempt.keyFor(JSON.stringify(body)),
          ...(state ? { "x-kui-state": state } : {}),
        },
        body: JSON.stringify(body),
      })
      status = res.status
      data = await res.json().catch(() => ({}))
    } catch {
      status = 0
    }
    attempt.settle(!isRetryable({ ok: status >= 200 && status < 300, status }))
    running.current = false
    setBusy(false)
    if (status >= 200 && status < 300) {
      notify.success(c.done)
      if (data.warning)
        notify.warning(data.warning.title, { description: data.warning.detail })
      router.replace(next ?? data.next ?? "/screens/admin")
      return
    }
    if (status === 0 || status >= 500) {
      const p =
        status === 0
          ? screenCopy.login.failed
          : {
              title: data.title ?? c.failed.title,
              detail: data.detail ?? c.failed.detail,
            }
      setNotice({ tone: "danger", title: p.title, text: p.detail })
      return
    }
    setNotice({
      tone: "danger",
      title: data.title ?? c.failed.title,
      text: data.detail,
    })
    if (data.errors) {
      const errs2 = data.errors
      flushSync(() => setErrors(errs2))
      focusFirstError(form.current)
    }
  }
  const panel = (
    <div className="flex w-full max-w-[400px] min-w-0 flex-col gap-(--kui-k)">
      <p className="m-0 text-center font-bold">{screenCopy.login.intro}</p>
      <Panel as="div" data-testid="login-panel">
        <form
          ref={form}
          method="dialog"
          noValidate
          aria-labelledby="login-title"
          onSubmit={submit}
          className="flex flex-col gap-(--kui-k)"
          data-testid="login-form"
        >
          {forced && <AutoSubmit selector='[data-testid="login-form"]' />}
          <h1
            id="login-title"
            className="m-0 text-(length:--kui-t) leading-(--kui-t-lh) font-bold"
          >
            {c.title}
          </h1>
          <p className="m-0 text-(length:--kui-x) leading-(--kui-x-lh) text-(--muted)">
            {c.description}
          </p>
          {notice && (
            <Alert
              tone={notice.tone}
              live={notice.tone === "danger" ? "alert" : "status"}
              title={notice.title}
              description={notice.text}
            >
              {notice.link && (
                <ButtonLink
                  size="sm"
                  variant="outline"
                  href={next ?? "/screens/admin"}
                >
                  {c.goNext}
                </ButtonLink>
              )}
            </Alert>
          )}
          <Field
            label={c.email}
            name="email"
            type="email"
            autoComplete="username"
            defaultValue={
              forced
                ? state === "long"
                  ? `${EN60}@example.com`
                  : "manager@example.com"
                : undefined
            }
            hideRequiredMark
            isRequired
            isPending={busy}
            isInvalid={Boolean(errors.email)}
            errorMessage={errors.email}
          />
          <PasswordField
            label={c.password}
            name="password"
            autoComplete="current-password"
            defaultValue={forced ? "wrong-password" : undefined}
            hideRequiredMark
            isRequired
            isPending={busy}
            isInvalid={Boolean(errors.password)}
            errorMessage={errors.password}
          />
          <Checkbox
            name="keep"
            isSelected={keep}
            onChange={setKeep}
            isReadOnly={busy}
          >
            {c.keep}
          </Checkbox>
          <Button type="submit" fullWidth isPending={busy} data-testid="login">
            {c.submit}
          </Button>
          <p className="m-0 text-(length:--kui-x) leading-(--kui-x-lh) text-(--muted)">
            {c.help}
          </p>
        </form>
      </Panel>
    </div>
  )
  return (
    <div className="@container min-w-0">
      <div
        className={`grid min-h-[calc(var(--kui-screen-h)-var(--kui-top-h))] min-w-0 px-(--kui-gut) ${layout === "split" ? "gap-(--kui-sec) py-(--kui-sec) @min-[760px]:grid-cols-2" : "place-items-center py-(--kui-sec)"}`}
      >
        {layout === "split" && (
          <section
            aria-label={c.intro}
            className="flex min-w-0 flex-col justify-center gap-(--kui-k) rounded-(--kui-card-r) bg-(--surface-secondary) p-(--kui-sec)"
            data-testid="intro"
          >
            <h2 className="m-0 text-(length:--kui-s) leading-(--kui-s-lh) font-semibold">
              {c.intro}
            </h2>
            <p className="m-0">{c.introText}</p>
          </section>
        )}
        <div className="flex w-full min-w-0 items-center justify-center">
          {panel}
        </div>
      </div>
    </div>
  )
}
