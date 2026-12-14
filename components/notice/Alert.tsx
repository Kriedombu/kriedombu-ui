"use client"

import { Alert as HeroAlert } from "@heroui/react"
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type RefObject,
} from "react"

import { Button } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { StatusIcon } from "../status/StatusIcon.tsx"

export type AlertTone = "info" | "success" | "warning" | "danger"
export type AlertProps = DomProps & {
  tone?: AlertTone
  title: ReactNode
  description?: ReactNode
  /** 설명 아래 — AlertActions · AlertList · AlertRejects */
  children?: ReactNode
  /** 나중에 생기는 얼럿만 — 처음부터 그려진 것은 역할이 없다(명세 50 공통 라) */
  live?: "status" | "alert"
}

const TitleContext = createContext<string | undefined>(undefined)

/** 안쪽 — 오류 요약 · 명령 결과가 제목과 설명의 id를 준다 */
export function AlertFrame({
  tone = "info",
  title,
  description,
  children,
  live,
  titleId,
  descriptionId,
  titleAs,
  ...rest
}: AlertProps & {
  titleId: string
  descriptionId?: string
  /** 제목을 제목(heading)으로 — 오류 요약(GOV.UK h2) */
  titleAs?: "h2"
}) {
  const copy = useCopy()
  return (
    <TitleContext.Provider value={titleId}>
      <HeroAlert
        {...domProps(rest, "alert")}
        data-tone={tone}
        className="kui-alert"
        role={live}
      >
        <HeroAlert.Indicator className="kui-alert-icon">
          <StatusIcon kind={tone} size={16} />
        </HeroAlert.Indicator>
        <HeroAlert.Content className="kui-alert-content">
          <HeroAlert.Title
            id={titleId}
            className="kui-alert-title"
            render={titleAs ? (p) => <h2 {...p} /> : undefined}
          >
            {/* 종류를 말로 — 아이콘 · 색에만 있던 뜻(1.4.1). 제목 맨 앞 — 아이콘 영역(따로 선 블록)에 두면 NVDA가
                앞 얼럿 끝 줄에 붙여 읽었다(alert 「…입니다. 성공」) */}
            <span className="kui-sr-only">{copy.alert.kind[tone]}</span>
            <span className="kui-alert-title-text">{title}</span>
          </HeroAlert.Title>
          {description && (
            <HeroAlert.Description
              id={descriptionId}
              className="kui-alert-description"
            >
              {description}
            </HeroAlert.Description>
          )}
          {children}
        </HeroAlert.Content>
      </HeroAlert>
    </TitleContext.Provider>
  )
}

/** 화면 안에 남는 얼럿 — 닫기 버튼이 없다(규칙 18) */
export function Alert(props: AlertProps) {
  return <AlertFrame {...props} titleId={useId()} />
}

/** 얼럿 안 버튼 그룹 */
export function AlertActions({
  children,
  ...rest
}: DomProps & { children: ReactNode }) {
  return (
    <div {...domProps(rest, "alert-actions")} className="kui-alert-actions">
      {children}
    </div>
  )
}

/** 얼럿 안 목록 — 앞 점 없음. 없으면 그리지 않는다 */
export function AlertList({
  items,
  ...rest
}: DomProps & {
  /** 목록 항목 — 앞 점 없는 목록. 빈 배열이면 아무것도 그리지 않음 */
  items: readonly ReactNode[]
}) {
  if (!items.length) return null
  return (
    <ul {...domProps(rest, "alert-list")} className="kui-alert-list">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  )
}

export type AlertReject = {
  id: string
  /** 「이름 — 이유」 */
  text: ReactNode
  onRemove: () => void
} & (
  | {
      /** 버튼의 읽는 이름 — 보이는 글 「제거」를 품는다 */
      removeLabel: string
      name?: string
    }
  | {
      removeLabel?: undefined
      /** 주면 읽는 이름을 만든다(『이름』 품목 제거) */
      name: string
    }
)
export type AlertRejectsProps = DomProps & {
  /** 항목마다 글과 「제거」 버튼 — 누른 항목이 사라지면 다음(없으면 앞) 항목의 버튼으로, 다 사라지면 그룹으로 포커스 */
  items: readonly AlertReject[]
  onRemoveAll?: () => void
  /** 기본 「담지 못한 품목 n개 제거」 */
  removeAllLabel?: string
}

/** 두 번 클릭이 밀려 올라온 다음 항목까지 지우지 않게 하는 때(ms) */
const AGAIN_MS = 500
function isAgain(last: RefObject<number>) {
  const now = performance.now()
  if (now - last.current < AGAIN_MS) return true
  last.current = now
  return false
}

/** 항목마다 이유와 「제거」 — 누른 항목이 사라지면 다음(없으면 앞) 항목의 버튼으로, 항목이 없으면 그룹으로 포커스 */
export function AlertRejects({
  items,
  onRemoveAll,
  removeAllLabel,
  ...rest
}: AlertRejectsProps) {
  const copy = useCopy()
  const titleId = useContext(TitleContext)
  const box = useRef<HTMLDivElement>(null)
  const last = useRef(-AGAIN_MS)
  const gone = useRef<{ id: string | null; at: number } | null>(null)
  /** 얼럿째 사라질 때 갈 곳 — 앱의 그룹이나 본문 */
  const outer = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const g = gone.current
    if (!g || (g.id !== null && items.some((x) => x.id === g.id))) return
    if (g.id === null && items.length) return
    gone.current = null
    const rows = box.current?.querySelectorAll<HTMLElement>(
      '[data-slot="alert-reject"] button'
    )
    const to = rows?.[Math.min(g.at, rows.length - 1)] ?? box.current
    to?.focus()
  }, [items])
  useEffect(
    () => () => {
      if (!gone.current) return
      gone.current = null
      const to = outer.current
      // 같은 위치에 다시 그려지는 일이 있어 다음 차례에 본다
      setTimeout(() => {
        const a = document.activeElement
        if (to?.isConnected && (!a || a === document.body)) to.focus()
      }, 0)
    },
    []
  )

  const remove = (id: string | null, at: number, run: () => void) => {
    if (isAgain(last)) return
    gone.current = { id, at }
    outer.current =
      box.current
        ?.closest('[data-slot="alert"]')
        ?.parentElement?.closest<HTMLElement>('[tabindex="-1"]') ?? null
    run()
  }

  return (
    <div
      {...domProps(rest, "alert-rejects")}
      ref={box}
      role="group"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="kui-alert-rejects"
    >
      {items.length > 0 && (
        <ul className="kui-alert-list">
          {items.map((x, i) => (
            <li
              key={x.id}
              data-slot="alert-reject"
              data-id={x.id}
              className="kui-alert-reject"
            >
              <span>{x.text}</span>
              <Button
                variant="text"
                aria-label={x.removeLabel ?? copy.alert.removeNamed(x.name)}
                onPress={() => remove(x.id, i, x.onRemove)}
              >
                {copy.alert.remove}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {onRemoveAll && items.length > 0 && (
        <Button
          variant="text"
          onPress={() => remove(null, 0, onRemoveAll)}
          data-slot="alert-remove-all"
        >
          {removeAllLabel ?? copy.alert.removeAll(items.length)}
        </Button>
      )}
    </div>
  )
}
