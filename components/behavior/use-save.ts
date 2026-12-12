"use client"

// 저장 폼 공통 — 읽기 · 검사 · 보내기(한 시도 한 키) · 결과(명세 105 · 대런 웹 settings-forms.tsx useSave)
// 성공은 토스트(폼을 밀지 않음), 거절 · 오류는 폼 위 얼럿(result), 값은 그대로. 문제 코드는 앱이 onReject에서 본다
import { useRef, useState } from "react"
import { flushSync } from "react-dom"

import { notify } from "../notice/toast-store.ts"
import { focusFirstError } from "./forms.ts"
import { useAttemptKey } from "./use-attempt-key.ts"

export type SaveErrors = Record<string, string>
export type SaveProblem = { title: string; detail?: string; code?: string }
export type SaveResult =
  | { ok: true; warning?: SaveProblem }
  | {
      ok: false
      problem?: SaveProblem
      errors?: SaveErrors
      /** 끊김 · 5xx — 같은 키로 다시 보낼 만한 것 */
      isRetryable?: boolean
    }
export type SaveNotice = {
  tone: "danger" | "warning"
  title: string
  text?: string
  retry?: boolean
}

export function useSave<B>({
  send,
  doneMessage,
  failed,
  refresh,
  focus = "field",
  onReject,
}: {
  send: (body: B, key: string) => Promise<SaveResult>
  /** 성공 토스트의 글 */
  doneMessage?: string
  /** send가 던졌을 때의 글 — 앱의 문구 */
  failed: SaveProblem
  /** 성공 뒤 값을 다시 받기(앱의 router.refresh) */
  refresh?: () => void
  /** 오류가 있을 때 포커스 — 첫 필드 또는 오류 요약(앱이 요약에 준다) */
  focus?: "field" | "summary"
  /** 거절을 앱이 먼저 본다 — true를 돌려주면 얼럿을 띄우지 않는다(화면을 옮긴 때 등) */
  onReject?: (problem: SaveProblem) => boolean | void
}) {
  const attempt = useAttemptKey()
  const [errors, setErrors] = useState<SaveErrors>({})
  const [isPending, setPending] = useState(false)
  const [result, setResult] = useState<SaveNotice | null>(null)
  const busy = useRef(false)

  const showErrors = (form: HTMLElement | null, errs: SaveErrors) => {
    flushSync(() => setErrors(errs))
    if (focus === "field") focusFirstError(form)
  }
  const run = async (
    form: HTMLFormElement | null,
    read: (errs: SaveErrors) => B,
    afterOk?: () => void
  ) => {
    if (busy.current) return
    const errs: SaveErrors = {}
    const body = read(errs)
    if (Object.keys(errs).length) return showErrors(form, errs)
    // 앞 시도의 오류를 제거한 뒤에도 틀린 필드(일부만 채운 날짜 — 값은 "")이 있으면 보내지 않는다
    flushSync(() => setErrors({}))
    if (focusFirstError(form)) return
    busy.current = true
    setPending(true)
    setResult(null)
    let r: SaveResult
    try {
      r = await send(body, attempt.keyFor(JSON.stringify(body)))
    } catch {
      r = { ok: false, problem: failed, isRetryable: true }
    }
    attempt.settle(r.ok || !r.isRetryable)
    busy.current = false
    setPending(false)
    if (r.ok) {
      if (r.warning)
        setResult({
          tone: "warning",
          title: r.warning.title,
          text: r.warning.detail,
        })
      if (doneMessage) notify.success(doneMessage)
      afterOk?.()
      refresh?.()
      return
    }
    if (r.errors && Object.keys(r.errors).length) showErrors(form, r.errors)
    const problem = r.problem
    if (!problem || onReject?.(problem)) return
    setResult({
      tone: "danger",
      title: problem.title,
      text: problem.detail,
      retry: r.isRetryable,
    })
  }
  return { errors, setErrors, isPending, result, setResult, run }
}
