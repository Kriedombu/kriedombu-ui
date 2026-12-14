"use client"

// 42-2 LineCard — 담은 항목 카드(명세 30의 42-2 · 05 30-3 · 30-15 · 30-16 · 30-17 · 30-18 · 30-20)
// 사진 | 내용 | 오른쪽(수량 · 금액 · 삭제). 위에 43과 같은 얼럿(05 30-3 — 담은 항목은 목록 위). 업무 값은 앱이 채운다
// 원본: 대런 웹 components/cart/cart-view.tsx:93-246 · 258-395 · quotes/basket-view.tsx:187-293 · 데모 복원-A.jsx:265-305 · 컴포넌트.css:245-248 · 259
import { Trash2 } from "lucide-react"
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useReady } from "../behavior/use-ready.ts"
import { Button } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { StatusIcon } from "../status/StatusIcon.tsx"

export type LineCardLine = { id: string; name: string }
type Result = boolean | void

export type LineCardListProps = DomProps & {
  /** 목록 이름 */
  label: string
  lines: readonly LineCardLine[]
  renderLine: (line: LineCardLine) => ReactNode
  /** false(또는 던짐)면 항목을 남기고 실패 메시지를 보인다 */
  onRemove: (id: string) => Promise<Result> | Result
  /** false(또는 던짐)면 복원하지 않고 실패를 얼럿에 보인다(05 30-17) */
  onUndo: (id: string) => Promise<Result> | Result
  /** 저장 중인 항목 — 모든 항목의 수량은 읽기 전용(앱이 useLineCard().isBusy로), 삭제는 aria-disabled(05 30-16) */
  busyId?: string | null
  /** 항목이 0개일 때 목록 대신 그릴 것 — 기본값 없음(주지 않으면 비어 있다) */
  empty?: ReactNode
}

type LineContext = {
  line: LineCardLine
  isBusy: boolean
  remove: () => void
  failed: boolean
}
const Ctx = createContext<LineContext | null>(null)

/** 항목 안에서 — 저장 중인지(수량 필드를 읽기 전용으로) */
export function useLineCard() {
  const c = useContext(Ctx)
  return { isBusy: c?.isBusy ?? false, name: c?.line.name ?? "" }
}

export function LineCardList({
  label,
  lines,
  renderLine,
  onRemove,
  onUndo,
  busyId = null,
  empty,
  ...rest
}: LineCardListProps) {
  const copy = useCopy().lineCard
  const [removed, setRemoved] = useState<LineCardLine | null>(null)
  const [undoFailed, setUndoFailed] = useState(false)
  const [restored, setRestored] = useState(false)
  const [failed, setFailed] = useState<string[]>([])
  const working = useRef(new Set<string>())
  const focusTo = useRef<string | null>(null)
  const root = useRef<HTMLDivElement>(null)

  // 그린 뒤 포커스 — 항목이 빠지거나 돌아온 다음
  useEffect(() => {
    const to = focusTo.current
    if (!to) return
    const el =
      to === "undo"
        ? root.current?.querySelector<HTMLElement>("[data-line-undo]")
        : root.current?.querySelector<HTMLElement>(
            `[data-line-remove="${CSS.escape(to)}"]`
          )
    if (!el) return
    focusTo.current = null
    el.focus()
  }, [lines, removed])

  const remove = async (line: LineCardLine) => {
    if (busyId !== null || working.current.has(line.id)) return
    working.current.add(line.id)
    const at = lines.findIndex((l) => l.id === line.id)
    let ok: Result = false
    try {
      ok = await onRemove(line.id)
    } catch {
      ok = false
    }
    working.current.delete(line.id)
    if (ok === false) {
      setFailed((f) => [...f, line.id])
      return
    }
    setFailed((f) => f.filter((x) => x !== line.id))
    const next = lines[at + 1] ?? lines[at - 1]
    focusTo.current = next ? next.id : "undo"
    setUndoFailed(false)
    setRestored(false)
    setRemoved(line)
  }
  const undo = async () => {
    if (!removed || working.current.has("undo")) return
    working.current.add("undo")
    let ok: Result = false
    try {
      ok = await onUndo(removed.id)
    } catch {
      ok = false
    }
    working.current.delete("undo")
    if (ok === false) {
      setUndoFailed(true)
      return
    }
    focusTo.current = removed.id
    setRemoved(null)
    setRestored(true)
  }

  const said = removed
    ? `${copy.removed(removed.name)}${undoFailed ? ` ${copy.undoFailed}` : ""}`
    : restored
      ? copy.restored
      : ""
  return (
    <div
      {...domProps(rest, "line-card-list")}
      ref={root}
      className="kui-lines-box"
    >
      {/* 얼럿 글은 늘 있고 버튼은 그 밖(라이브 리전에 누를 것을 넣지 않는다) */}
      <div className="kui-lines-notice" data-shown={removed ? "" : undefined}>
        <p role="status" className="kui-lines-said">
          <span className={removed ? undefined : "kui-sr-only"}>{said}</span>
        </p>
        {removed && (
          <Button
            variant="outline"
            size="sm"
            data-line-undo=""
            onPress={undo}
            isDisabled={busyId !== null}
          >
            {copy.undo}
          </Button>
        )}
      </div>
      {lines.length ? (
        <ul aria-label={label} className="kui-lines">
          {lines.map((line) => (
            <Ctx.Provider
              key={line.id}
              value={{
                line,
                isBusy: busyId !== null,
                remove: () => void remove(line),
                failed: failed.includes(line.id),
              }}
            >
              {renderLine(line)}
            </Ctx.Provider>
          ))}
        </ul>
      ) : (
        empty
      )}
    </div>
  )
}

export type LineCardProps = DomProps & {
  /** 사진(89) */
  media?: ReactNode
  /** 작은 번호(상품 코드) */
  code?: ReactNode
  /** 항목 이름 — href가 있으면 링크 */
  title: ReactNode
  /** 주면 이름이 그 주소로 가는 앱 링크 */
  href?: string
  /** 이름 아래 보조 글 */
  description?: ReactNode
  /** 표시 줄(반품 불가 등) */
  mark?: ReactNode
  /** 이름 아래 안내 한 줄 — tone(warning · danger) 아이콘과 글. danger면 항목 전체가 문제 상태(data-bad) */
  notice?: { tone: "warning" | "danger"; text: ReactNode }
  /** 저장 실패 메시지 — 다시 시도는 실패한 그 값을 다시 보낸다 */
  error?: { title: ReactNode; text?: ReactNode; onRetry?: () => void }
  /** 수량 필드(16) */
  quantity?: ReactNode
  /** 맞춤 안내(정중히 읽음) */
  adjusted?: ReactNode
  amount?: ReactNode
}

export function LineCard({
  media,
  code,
  title,
  href,
  description,
  mark,
  notice,
  error,
  quantity,
  adjusted,
  amount,
  ...rest
}: LineCardProps) {
  const copy = useCopy().lineCard
  const ready = useReady()
  const c = useContext(Ctx)
  const bad = notice?.tone === "danger" || Boolean(error) || c?.failed
  return (
    <li
      {...domProps(rest, "line-card")}
      data-line={c?.line.id}
      data-bad={bad ? "" : undefined}
      className="kui-line"
    >
      {/* 썸네일은 꾸밈 — 바로 뒤 이름 링크와 같은 말을 두 번 읽지 않게(ProductCard의 alt="" 규칙과 같음) */}
      <div className="kui-line-media" aria-hidden="true">
        {media}
      </div>
      <div className="kui-line-info">
        {code && <p className="kui-line-code">{code}</p>}
        {href ? (
          <AppLink href={href} className="kui-line-name">
            {title}
          </AppLink>
        ) : (
          <p className="kui-line-name">{title}</p>
        )}
        {description && <p className="kui-line-desc">{description}</p>}
        {mark && <p className="kui-line-mark">{mark}</p>}
        {notice && (
          <p className="kui-line-notice" data-tone={notice.tone}>
            <StatusIcon kind={notice.tone} size={14} />
            <span>{notice.text}</span>
          </p>
        )}
        {error && (
          <div role="alert" className="kui-line-error">
            <p className="kui-line-error-title">{error.title}</p>
            {error.text && <p className="kui-line-desc">{error.text}</p>}
            {error.onRetry && (
              <Button size="sm" variant="outline" onPress={error.onRetry}>
                {copy.retry}
              </Button>
            )}
          </div>
        )}
        {c?.failed && (
          <p role="alert" className="kui-line-error-title">
            {copy.removeFailed}
          </p>
        )}
      </div>
      <div className="kui-line-side">
        {quantity && <div className="kui-line-qty">{quantity}</div>}
        <p aria-live="polite" className="kui-line-adjusted">
          {adjusted}
        </p>
        {amount !== undefined && (
          <p className="kui-line-amount">
            <span className="kui-sr-only">{copy.amount}</span>
            {amount}
          </p>
        )}
        {c && (
          <span className="kui-line-remove" data-print-hide="">
            <Button
              variant="ghost"
              data-line-remove={c.line.id}
              aria-label={copy.removeLabel(c.line.name)}
              startIcon={<Trash2 />}
              isDisabled={!ready}
              // 저장 중 — 포커스를 지키고 흐리지 않는다(05 30-16)
              aria-disabled={c.isBusy ? "true" : undefined}
              onPress={() => {
                if (!c.isBusy) c.remove()
              }}
            >
              {copy.remove}
            </Button>
          </span>
        )}
      </div>
    </li>
  )
}
