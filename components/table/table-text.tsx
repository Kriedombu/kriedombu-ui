"use client"

// 서버 컴포넌트(44 · 45 · 46 · 42)가 기본 글 하나를 그릴 때 — 글 한 줄만 클라이언트로
import { useCopy } from "../copy/copy-context.tsx"

export type TableTextPick =
  "list.emptyNone" | "list.unread" | "timeline.empty" | "emptyValue"

export function TableText({ pick }: { pick: TableTextPick }) {
  const c = useCopy()
  switch (pick) {
    case "list.emptyNone":
      return <>{c.list.emptyNone}</>
    case "list.unread":
      return <>{c.list.unread}</>
    case "timeline.empty":
      return <>{c.timeline.empty}</>
    default:
      return <>{c.emptyValue}</>
  }
}
