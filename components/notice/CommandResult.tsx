"use client"

// 66 명령 결과 슬롯 — 대런 웹 command-result.tsx. 명령한 항목은 목록에서 사라질 수 있어 결과를 목록 위 같은 위치에 둔다
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { refocusAfterOverlay } from "../behavior/refocus.ts"
import { ReloadButton } from "../button/ReloadButton.tsx"
import { RetryButton } from "../button/RetryButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import {
  StatusBadge,
  type StatusBadgeSize,
  type StatusTone,
} from "../status/StatusBadge.tsx"
import { StatusIcon } from "../status/StatusIcon.tsx"
import { AlertActions, AlertFrame } from "./Alert.tsx"

export type CommandResult = {
  kind: "success" | "error"
  /** 오류에서 비우면 command.failed · command.failedBody */
  title?: ReactNode
  text?: ReactNode
  /** 성공 + 경고 — 일어났다. 경고는 한 줄로 덧붙인다 */
  warning?: ReactNode
  /** 다음에 할 일 — 앱의 버튼 · 링크(화면 새로고침은 reload) */
  action?: ReactNode
} & (
  | {
      /** 있으면 다시 시도 — 같은 멱등성 키(104)는 쓰는 쪽 */
      retry?: () => void | Promise<unknown>
      reload?: never
    }
  | {
      /**
       * 화면 새로고침(ReloadButton — 지금 주소의 문서를 다시 엶) — 다시 해도 소용없는 실패(모르는 거절 · 예상 밖 응답)에.
       * 다시 시도와 함께 두지 않는다
       */
      reload: true
      retry?: never
    }
)
export type ShowResult = (
  result: CommandResult | null,
  options?: {
    /** 명령한 버튼이 사라질 때 — 슬롯으로 포커스. 그때는 포커스로만 읽힌다 */
    focus?: boolean
    /** 슬롯이 둘일 때 — Slot의 id */
    slot?: string
  }
) => void

type Entry = { result: CommandResult | null; n: number; isFocused: boolean }
type Entries = Record<string, Entry | undefined>
const DEFAULT = ""

const ShowContext = createContext<ShowResult>(() => {})
const EntriesContext = createContext<Entries>({})

export function CommandResultProvider({
  initial = null,
  children,
}: {
  /** 미리 채움 — 저절로 읽히지 않는다 */
  initial?: CommandResult | null
  children: ReactNode
}) {
  const [entries, setEntries] = useState<Entries>({
    [DEFAULT]: { result: initial, n: 0, isFocused: false },
  })
  const show = useCallback<ShowResult>(
    (result, { focus = false, slot = DEFAULT } = {}) =>
      setEntries((v) => ({
        ...v,
        [slot]: { result, n: (v[slot]?.n ?? 0) + 1, isFocused: focus },
      })),
    []
  )
  return (
    <ShowContext.Provider value={show}>
      <EntriesContext.Provider value={entries}>
        {children}
      </EntriesContext.Provider>
    </ShowContext.Provider>
  )
}

/** 결과를 슬롯에 놓는다 — null이면 비운다 */
export const useCommandResult = () => useContext(ShowContext)

/** 결과 슬롯 — 목록 위에 둔다. 늘 있어야 바뀔 때 읽힌다. 비었으면 흐름에서 빠진다 */
export function CommandResultSlot({ id, ...rest }: DomProps) {
  const copy = useCopy()
  const entry = useContext(EntriesContext)[id ?? DEFAULT]
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const textId = useId()
  const n = entry?.n ?? 0
  const isFocused = entry?.isFocused ?? false
  // 포커스를 받을 때만 tabindex를 단다(GOV.UK Frontend setFocus). 늘 달면 빈 슬롯을 NVDA가 「빈줄」로 읽는다.
  // 옮길 결과가 오면 달고, 포커스가 떠나면 뗀다. 포커스가 있는 동안은 다음 결과 · 비우기에도 떼지 않는다(포커스가 본문으로 사라지지 않게)
  const [isHere, setHere] = useState(false)
  const [left, setLeft] = useState(0)
  useEffect(() => {
    // 확인 다이얼로그가 닫히며 포커스를 연 버튼에 돌려준 뒤에 옮긴다
    if (n && isFocused) refocusAfterOverlay(ref.current)
  }, [n, isFocused])
  const r = entry?.result
  const isError = r?.kind === "error"
  const title = r?.title ?? (isError ? copy.command.failed : "")
  const text =
    r?.text ?? (isError && !r.title ? copy.command.failedBody : undefined)
  return (
    <div
      {...domProps(rest, "command-result")}
      id={id}
      ref={ref}
      tabIndex={isHere || (r && isFocused && left !== n) ? -1 : undefined}
      onFocus={(e) => {
        if (e.target === e.currentTarget) setHere(true)
      }}
      onBlur={(e) => {
        // 브라우저 창을 옮긴 것이면(문서의 포커스는 그대로) 두고 본다
        if (
          e.target !== e.currentTarget ||
          document.activeElement === e.currentTarget
        )
          return
        setHere(false)
        setLeft(n)
      }}
      data-empty={r ? undefined : ""}
      aria-live={isFocused ? "off" : "polite"}
      aria-atomic="true"
      className="kui-command-result"
      {...(r && {
        role: "group",
        "aria-labelledby": titleId,
        "aria-describedby": text ? textId : undefined,
      })}
    >
      {r && (
        // 같은 글을 다시 보내도 읽히게 새로 그린다
        <AlertFrame
          key={n}
          tone={isError ? "danger" : "success"}
          titleId={titleId}
          descriptionId={textId}
          title={title}
          description={text}
          data-result={r.kind}
        >
          {r.warning && (
            <p className="kui-command-warning">
              <StatusIcon kind="warning" size={14} />
              <span>{r.warning}</span>
            </p>
          )}
          {(r.action || r.retry || r.reload) && (
            <AlertActions>
              {r.retry && (
                <RetryButton
                  onRetry={r.retry}
                  label={copy.command.retry}
                  size="sm"
                  data-slot="command-retry"
                />
              )}
              {r.reload && (
                <ReloadButton size="sm" data-slot="command-reload" />
              )}
              {r.action}
            </AlertActions>
          )}
        </AlertFrame>
      )}
    </div>
  )
}

/** 한 줄 상태 글 — 빈 때도 한 줄을 비워 두어 글이 떠도 아래를 밀지 않는다 */
export function StatusLine({
  children,
  tone,
  size,
  ...rest
}: DomProps & {
  children?: ReactNode
  /** 주면 69 배지 형태 */
  tone?: StatusTone
  /** 배지 크기(tone이 있을 때) — md(기본) · lg · xl(멀리서 읽는 상태 밴드) */
  size?: StatusBadgeSize
}) {
  return (
    <p
      {...domProps(rest, "status-line")}
      role="status"
      className="kui-status-line"
    >
      {children && tone ? (
        <StatusBadge tone={tone} size={size}>
          {children}
        </StatusBadge>
      ) : (
        children
      )}
    </p>
  )
}
