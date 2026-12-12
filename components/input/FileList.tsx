"use client"

// 파일 목록(명세 20) — 파일마다 상태. 상태는 앱이 준 대로만 바뀐다. 사진 순서 관리는 92
import { X } from "lucide-react"
import { useEffect, useRef, useState, type RefObject } from "react"

import { Button } from "../button/Button.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { RetryButton } from "../button/RetryButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import type { Copy } from "../copy/ko.ts"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { StatusIcon } from "../status/StatusIcon.tsx"
import { Truncate } from "../text/Truncate.tsx"

export type FileItem = {
  id: string
  name: string
  /** 크기 · 페이지 수 */
  meta?: string
  status: "idle" | "uploading" | "done" | "error"
  /** 0-100 — 없으면 정해지지 않은 진행 */
  progress?: number
  error?: string
  /** 있는 것만 버튼으로 — 거절은 onRemove, 실패는 onRetry */
  actions?: {
    onCancel?: () => void
    onPreview?: () => void
    onReplace?: () => void
    onRemove?: () => void
    onRetry?: () => void | Promise<unknown>
  }
}

export type FileListProps = DomProps & {
  items: readonly FileItem[]
  /** 항목을 다 지웠을 때 포커스 — 올리기 버튼 */
  fallbackRef?: RefObject<HTMLElement | null>
}

type Action = "cancel" | "remove"

/** 끝난 순간 · 실패한 순간만 한 번 읽는다(05 20-26) */
function useSpoken(items: readonly FileItem[], copy: Copy["file"]) {
  const [text, setText] = useState("")
  const [seen, setSeen] = useState(items)
  if (seen !== items) {
    setSeen(items)
    const said: string[] = []
    for (const x of items) {
      const was = seen.find((y) => y.id === x.id)
      if (!was || was.status === x.status) continue
      if (x.status === "done") said.push(copy.done(x.name))
      if (x.status === "error") said.push(copy.failed(x.name, x.error ?? ""))
    }
    if (said.length) setText(said.join(" "))
  }
  return text
}

export function FileList({ items, fallbackRef, ...rest }: FileListProps) {
  const copy = useCopy().file
  const root = useRef<HTMLUListElement>(null)
  const spoken = useSpoken(items, copy)
  const gone = useRef<{ id: string; index: number; action: Action } | null>(
    null
  )
  // 항목이 사라진 뒤 — 다음 항목의 같은 버튼, 없으면 올리기 버튼
  useEffect(() => {
    const g = gone.current
    if (!g || items.some((x) => x.id === g.id)) return
    gone.current = null
    const same = [
      ...(root.current?.querySelectorAll<HTMLElement>(
        `[data-action="${g.action}"]`
      ) ?? []),
    ].find(
      (b) =>
        Number(b.closest<HTMLElement>("[data-index]")?.dataset.index) >= g.index
    )
    const el = same ?? fallbackRef?.current
    el?.focus()
  }, [items, fallbackRef])
  const leave = (
    x: FileItem,
    index: number,
    action: Action,
    run: () => void
  ) => {
    gone.current = { id: x.id, index, action }
    run()
  }
  return (
    <>
      <ul
        {...domProps(rest, "file-list")}
        ref={root}
        className="kui-file-list"
        aria-label={
          (domProps(rest)["aria-label"] as string | undefined) ?? copy.list
        }
      >
        {items.map((x, i) => {
          const a = x.actions ?? {}
          const any = x.status === "uploading" && x.progress === undefined
          const pct = Math.min(100, Math.max(0, Math.round(x.progress ?? 0)))
          return (
            <li
              key={x.id}
              className="kui-file-item"
              data-index={i}
              data-status={x.status}
            >
              <Truncate>{x.name}</Truncate>
              <span className="kui-file-actions">
                {a.onCancel && (
                  <Button
                    variant="ghost"
                    data-action="cancel"
                    aria-label={copy.cancelOne(x.name)}
                    onPress={() => leave(x, i, "cancel", a.onCancel!)}
                  >
                    {copy.cancel}
                  </Button>
                )}
                {a.onPreview && (
                  <Button
                    variant="ghost"
                    aria-label={copy.previewOne(x.name)}
                    onPress={a.onPreview}
                  >
                    {copy.preview}
                  </Button>
                )}
                {a.onReplace && (
                  <Button
                    variant="ghost"
                    aria-label={copy.replaceOne(x.name)}
                    onPress={a.onReplace}
                  >
                    {copy.replace}
                  </Button>
                )}
                {a.onRetry && (
                  <RetryButton
                    aria-label={copy.retryOne(x.name)}
                    onRetry={a.onRetry}
                  />
                )}
                {a.onRemove && (
                  <IconButton
                    variant="ghost"
                    label={copy.removeOne(x.name)}
                    icon={<X size={16} />}
                    data-action="remove"
                    onPress={() => leave(x, i, "remove", a.onRemove!)}
                  />
                )}
              </span>
              {x.status === "uploading" && (
                <div
                  role="progressbar"
                  className="kui-file-bar"
                  data-any={any ? "" : undefined}
                  aria-label={copy.progress(x.name)}
                  aria-valuemin={any ? undefined : 0}
                  aria-valuemax={any ? undefined : 100}
                  aria-valuenow={any ? undefined : pct}
                >
                  <i style={any ? undefined : { width: `${pct}%` }} />
                </div>
              )}
              {x.status === "error" && x.error ? (
                <div className="kui-file-meta" data-kind="error">
                  <StatusIcon kind="danger" size={14} />
                  <SrGap />
                  <span>{x.error}</span>
                </div>
              ) : x.status === "uploading" ? (
                <div className="kui-file-meta">
                  <SrGap />
                  {any ? copy.uploadingAny : copy.uploading(pct)}
                </div>
              ) : (
                x.meta && (
                  // 낭독 경계는 글 첫머리에 — 이름 뒤에 두면 잘린 이름(포커스 위치)과 버튼 사이에서 「빈줄」로 읽힌다(결정 194)
                  <div className="kui-file-meta">
                    <SrGap />
                    {x.meta}
                  </div>
                )
              )}
            </li>
          )
        })}
      </ul>
      <span role="status" className="kui-sr-only" data-file-spoken="">
        {spoken}
      </span>
    </>
  )
}
