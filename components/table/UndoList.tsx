"use client"

// 43 UndoList — 묻지 않고 지우고 그 자리에서 실행 취소(명세 30의 43 · 05 30-3 · 30-15 · 30-19 · 30-20)
// 지운 항목 그 자리에 「『이름』 항목을 삭제했습니다 · 실행 취소」가 남는다 — 항목마다 따로, 다음 삭제가 앞 것을 지우지 않는다. 토스트를 쓰지 않는다(WCAG 2.2.1)
// 원본: 대런 웹 kit/undo-list.tsx:27-163 · 데모 데모.jsx:67(그 줄 자리) · 복원-A.jsx:282-287
import { RotateCcw, Trash2 } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { useReady } from "../behavior/use-ready.ts"
import { Button } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { useRenderState } from "../core/render-state.ts"

export type UndoItem = {
  id: string
  /** 알림과 버튼 이름 */
  label: string
  content: ReactNode
}

export type UndoListProps = DomProps & {
  items: readonly UndoItem[]
  /** 목록 이름 */
  label: string
  /** grid = 셀 아래 버튼 */
  layout?: "list" | "grid"
  /** 서버에 알림 — 실패하면 되돌리는 일은 앱(items를 다시 전달) */
  /** false(약속이면 false로 풀림)를 돌려주면 서버가 거절한 것 — 그 항목을 복원한다 */
  onRemove?: (id: string) => void | boolean | Promise<void | boolean>
  onUndo?: (id: string) => void
  /** 다 지웠을 때(자리의 글이 남아 있는 동안은 나오지 않음) */
  empty?: ReactNode
}

type Entry = { item: UndoItem; gone: boolean }

/** 누른 때(ms) — 사건 처리에서만 호출한다 */
const clock = () => performance.now()

/** 새 items에 지운 항목의 위치를 지킨다 — 앱이 지운 항목을 빼고 전달해도 그 자리에 글이 남는다 */
function merge(prev: Entry[], items: readonly UndoItem[]): Entry[] {
  const ids = new Set(items.map((i) => i.id))
  const was = new Map(prev.map((e) => [e.item.id, e]))
  const out: Entry[] = items.map((item) => ({
    item,
    gone: was.get(item.id)?.gone ?? false,
  }))
  prev.forEach((e, i) => {
    if (e.gone && !ids.has(e.item.id)) out.splice(Math.min(i, out.length), 0, e)
  })
  return out
}

export function UndoList({
  items,
  label,
  layout = "list",
  onRemove,
  onUndo,
  empty,
  ...rest
}: UndoListProps) {
  const copy = useCopy().undo
  const ready = useReady()
  const [entries, setEntries] = useRenderState<Entry[]>(() =>
    items.map((item) => ({ item, gone: false }))
  )
  const [synced, setSynced] = useState(items)
  if (synced !== items) {
    setSynced(items)
    setEntries((prev) => merge(prev, items))
  }
  const [said, setSaid] = useState("")
  // 그린 뒤 옮길 포커스 — 누른 버튼은 이미 없다
  const focusTo = useRef<{ id: string; what: "undo" | "remove" } | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const asked = useRef(new Set<string>())
  const goneAt = useRef(new Map<string, number>())
  useEffect(() => {
    const to = focusTo.current
    if (!to) return
    focusTo.current = null
    root.current
      ?.querySelector<HTMLElement>(
        `[data-undo-${to.what}="${CSS.escape(to.id)}"]`
      )
      ?.focus()
  }, [entries])

  const remove = (id: string) => {
    // 같은 항목의 두 번째 클릭은 버린다 — 복원한 뒤 0.5초 안의 클릭은 실행 취소의 두 번째 클릭
    if (asked.current.has(id)) return
    if (clock() - (goneAt.current.get(id) ?? -1e9) < 500) return
    asked.current.add(id)
    goneAt.current.set(id, clock())
    const e = entries.find((x) => x.item.id === id)
    if (!e || e.gone) return
    setEntries((p) =>
      p.map((x) => (x.item.id === id ? { ...x, gone: true } : x))
    )
    setSaid(copy.removed(e.item.label))
    focusTo.current = { id, what: "undo" }
    void Promise.resolve(onRemove?.(id))
      .catch(() => false)
      .then((ok) => {
        if (ok !== false) return
        asked.current.delete(id)
        focusTo.current = { id, what: "remove" }
        setEntries((p) =>
          p.map((x) => (x.item.id === id ? { ...x, gone: false } : x))
        )
        setSaid("")
      })
  }
  const undo = (id: string) => {
    if (!asked.current.has(id)) return
    // 실행 취소는 삭제 버튼 위치에 나타난다 — 0.5초 안의 클릭은 삭제의 두 번째 클릭이라 버린다
    if (clock() - (goneAt.current.get(id) ?? 0) < 500) return
    asked.current.delete(id)
    goneAt.current.set(id, clock())
    setEntries((p) =>
      p.map((x) => (x.item.id === id ? { ...x, gone: false } : x))
    )
    // 복원하면 알림을 지우고 한 번 읽는다(05 30-15)
    setSaid(copy.restored)
    focusTo.current = { id, what: "remove" }
    onUndo?.(id)
  }

  const none = entries.length === 0
  return (
    <div
      {...domProps(rest, "undo-list")}
      ref={root}
      data-layout={layout}
      className="kui-undo"
    >
      <p role="status" className="kui-sr-only">
        {said}
      </p>
      {none ? (
        empty
      ) : (
        <ul aria-label={label} className="kui-undo-items">
          {entries.map(({ item, gone }) => (
            <li
              key={item.id}
              className="kui-undo-item"
              data-gone={gone ? "" : undefined}
            >
              {gone ? (
                <>
                  <p className="kui-undo-text">{copy.removed(item.label)}</p>
                  <Button
                    variant="ghost"
                    data-undo-undo={item.id}
                    aria-label={copy.undoLabel(item.label)}
                    startIcon={<RotateCcw />}
                    onPress={() => undo(item.id)}
                  >
                    {copy.undo}
                  </Button>
                </>
              ) : (
                <>
                  <div className="kui-undo-content">{item.content}</div>
                  <span data-print-hide="" className="kui-undo-remove">
                    <Button
                      variant="ghost"
                      data-undo-remove={item.id}
                      aria-label={copy.removeLabel(item.label)}
                      startIcon={<Trash2 />}
                      isDisabled={!ready}
                      onPress={() => remove(item.id)}
                    >
                      {copy.remove}
                    </Button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
