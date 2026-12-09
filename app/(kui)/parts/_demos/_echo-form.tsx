"use client"

import { useState } from "react"
import { Button } from "kriedombu-ui"
import { TestOut } from "./_test-out"

/** 폼이 내보내는 값을 그대로 보인다 — 자바스크립트가 없으면 GET으로 주소에 나간다. isAction이면 React 폼 동작 */
export function EchoForm({
  id,
  isAction = false,
  children,
}: {
  id: string
  isAction?: boolean
  children: React.ReactNode
}) {
  const [out, setOut] = useState("")
  const show = (fd: FormData) =>
    setOut([...fd.entries()].map(([k, v]) => `${k}=${String(v)}`).join("&"))
  return (
    <form
      noValidate
      className="demo-col"
      data-testid={id}
      {...(isAction
        ? { action: show }
        : {
            method: "get",
            onSubmit: (e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault()
              show(new FormData(e.currentTarget))
            },
          })}
    >
      {children}
      <div className="demo-row">
        <Button type="submit" variant="outline">
          값 보내기
        </Button>
        <Button type="reset" variant="ghost">
          처음 값
        </Button>
        <TestOut data-testid={`${id}-out`}>{out}</TestOut>
      </div>
    </form>
  )
}
