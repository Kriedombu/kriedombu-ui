"use client"

// 51 Disclosure · DisclosureGroup · LatestFold — 펼치는 카드 · 공지 접기(명세 40의 51 · 05 40-7 · 40-8 · 40-9)
// line = HeroUI Accordion · card = details/summary(자바스크립트 없이 열림) · Disclosure · LatestFold = HeroUI Disclosure
// 원본: 대런 웹 components/home/notice-fold.tsx:29-109 · app/(site)/faq/page.tsx:67-90 · components/kit/narrow-fold.tsx:19-75 · 되살림-D:250-252
import { Accordion, Disclosure as HeroDisclosure } from "@heroui/react"
import { ArrowRight, ChevronDown } from "lucide-react"
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { StableLabel } from "../button/StableLabel.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import type { HeadingLevel } from "./Panel.tsx"

type Keys = Iterable<string>
type GroupValue = {
  variant: "line" | "card"
  open?: Set<string>
  toggle?: (id: string, on: boolean) => void
  headingLevel: HeadingLevel
}
const GroupContext = createContext<GroupValue>({
  variant: "line",
  headingLevel: 3,
})

export type DisclosureGroupProps = DomProps & {
  variant?: "line" | "card"
  /** 펼친 것 — 조절할 때(card는 details의 open) */
  expandedKeys?: Keys
  defaultExpandedKeys?: Keys
  onExpandedChange?: (keys: Set<string>) => void
  /** line만 — card는 늘 여럿을 함께 펼칠 수 있다 */
  allowsMultipleExpanded?: boolean
  /** 머리의 제목 단계(line) */
  headingLevel?: HeadingLevel
  "aria-label"?: string
  children: ReactNode
}

export function DisclosureGroup({
  variant = "line",
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  allowsMultipleExpanded = false,
  headingLevel = 3,
  children,
  ...rest
}: DisclosureGroupProps) {
  const [inner, setInner] = useState(() => new Set(defaultExpandedKeys ?? []))
  const open = expandedKeys ? new Set(expandedKeys) : inner
  if (variant === "card") {
    const toggle = (id: string, on: boolean) => {
      const next = new Set(open)
      if (on) next.add(id)
      else next.delete(id)
      if (!expandedKeys) setInner(next)
      onExpandedChange?.(next)
    }
    return (
      <GroupContext.Provider value={{ variant, open, toggle, headingLevel }}>
        <ul
          {...domProps(rest)}
          data-slot="disclosure-group"
          data-variant="card"
          className="kui-faq"
        >
          {children}
        </ul>
      </GroupContext.Provider>
    )
  }
  return (
    <GroupContext.Provider value={{ variant, headingLevel }}>
      <Accordion
        {...domProps(rest)}
        data-slot="disclosure-group"
        data-variant="line"
        className="kui-fold-group"
        hideSeparator
        allowsMultipleExpanded={allowsMultipleExpanded}
        {...(expandedKeys && { expandedKeys: new Set(expandedKeys) })}
        {...(defaultExpandedKeys && {
          defaultExpandedKeys: new Set(defaultExpandedKeys),
        })}
        onExpandedChange={(k) =>
          onExpandedChange?.(new Set([...k].map(String)))
        }
      >
        {children}
      </Accordion>
    </GroupContext.Provider>
  )
}

export type DisclosureItemProps = DomProps & {
  id: string
  title: ReactNode
  /** 제목 위 작은 글(분류) */
  meta?: ReactNode
  isDisabled?: boolean
  children: ReactNode
}

export function DisclosureItem({
  id,
  title,
  meta,
  isDisabled = false,
  children,
  ...rest
}: DisclosureItemProps) {
  const g = useContext(GroupContext)
  if (g.variant === "card") {
    const isOpen = g.open?.has(id) ?? false
    return (
      <li {...domProps(rest)} className="kui-faq-item">
        <details
          open={isOpen}
          data-disabled={isDisabled || undefined}
          onToggle={(e) => {
            const on = e.currentTarget.open
            if (on !== isOpen) g.toggle?.(id, on)
          }}
        >
          <summary
            aria-disabled={isDisabled || undefined}
            onClick={(e) => {
              if (isDisabled) e.preventDefault()
            }}
          >
            <span className="kui-faq-head">
              {meta && <span className="kui-fold-meta">{meta}</span>}
              <span className="kui-faq-title">{title}</span>
            </span>
            <ChevronDown className="kui-fold-chevron" aria-hidden="true" />
          </summary>
          <div className="kui-faq-body">{children}</div>
        </details>
      </li>
    )
  }
  return (
    <Accordion.Item
      {...domProps(rest)}
      id={id}
      isDisabled={isDisabled}
      className="kui-fold-item"
    >
      <Accordion.Heading level={g.headingLevel} className="kui-fold-heading">
        <Accordion.Trigger className="kui-fold-trigger">
          <span className="kui-fold-head">
            {meta && <span className="kui-fold-meta">{meta}</span>}
            <span className="kui-fold-title">{title}</span>
          </span>
          <Accordion.Indicator className="kui-fold-chevron" />
        </Accordion.Trigger>
      </Accordion.Heading>
      <Accordion.Panel className="kui-fold-panel">
        <Accordion.Body className="kui-fold-body">{children}</Accordion.Body>
      </Accordion.Panel>
    </Accordion.Item>
  )
}

export type DisclosureProps = DomProps & {
  title: ReactNode
  /** 둘째 줄(값이 보임) */
  subtitle?: ReactNode
  headingLevel?: HeadingLevel
  isExpanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  isDisabled?: boolean
  /** 부모 폭이 이 값보다 좁을 때만 접는다(05 40-7) — 넓으면 단추 없이 늘 펼침. 서버는 펼쳐 그린다 */
  collapseBelow?: 768 | 1024
  children: ReactNode
}

/** 두 줄 머리 하나 */
export function Disclosure({
  title,
  subtitle,
  headingLevel = 3,
  isExpanded,
  defaultExpanded = false,
  onExpandedChange,
  isDisabled,
  collapseBelow,
  children,
  ...rest
}: DisclosureProps) {
  const root = useRef<HTMLDivElement>(null)
  const [inner, setInner] = useState(defaultExpanded)
  // 좁은 폭에서만 접는 칸 — 붙기 전에는 펼친 채(서버 · 자바스크립트 꺼짐), 붙은 뒤 폭을 재서 정한다
  const [wide, setWide] = useState<boolean | null>(null)
  const [userOpen, setUserOpen] = useState<boolean | null>(null)
  useEffect(() => {
    const el = root.current
    if (!collapseBelow || !el) return
    const measure = () => setWide(el.clientWidth >= collapseBelow)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [collapseBelow])
  const expanded = collapseBelow
    ? wide === null || wide
      ? true
      : (isExpanded ?? userOpen ?? defaultExpanded)
    : (isExpanded ?? inner)
  const change = (v: boolean) => {
    if (collapseBelow) setUserOpen(v)
    else if (isExpanded === undefined) setInner(v)
    onExpandedChange?.(v)
  }
  return (
    <div
      ref={root}
      className="kui-fold-box"
      data-collapse={collapseBelow}
      data-wide={collapseBelow && wide ? "" : undefined}
      data-attached={!collapseBelow || wide !== null ? "" : undefined}
    >
      <HeroDisclosure
        {...domProps(rest)}
        data-slot="disclosure"
        className="kui-fold-item kui-fold-one"
        isExpanded={expanded}
        onExpandedChange={change}
        isDisabled={isDisabled}
      >
        <HeroDisclosure.Heading
          level={headingLevel}
          className="kui-fold-heading"
        >
          <HeroDisclosure.Trigger className="kui-fold-trigger">
            <span className="kui-fold-head">
              <span className="kui-fold-title">{title}</span>
              {subtitle && <span className="kui-fold-sub">{subtitle}</span>}
            </span>
            <HeroDisclosure.Indicator className="kui-fold-chevron" />
          </HeroDisclosure.Trigger>
        </HeroDisclosure.Heading>
        <HeroDisclosure.Content className="kui-fold-panel">
          <HeroDisclosure.Body className="kui-fold-body">
            {children}
          </HeroDisclosure.Body>
        </HeroDisclosure.Content>
      </HeroDisclosure>
    </div>
  )
}

export type LatestFoldItem = {
  title: string
  href: string
  /** 게시일 글 — 앱 */
  date: ReactNode
  /** 「중요」 같은 표시 */
  mark?: ReactNode
}

export type LatestFoldProps = DomProps & {
  /** 「공지」 */
  title: string
  headingLevel?: HeadingLevel
  /** 게시일이 가장 늦은 것(앱이 골라 넘김) */
  latest: { title: string; href: string }
  items: readonly LatestFoldItem[]
  /** 「공지 모두 보기」 */
  more?: { label: string; href: string }
}

/** 접되 최신 공지 하나를 보이는 접기 */
export function LatestFold({
  title,
  headingLevel = 3,
  latest,
  items,
  more,
  ...rest
}: LatestFoldProps) {
  const copy = useCopy()
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const Heading = `h${headingLevel}` as const
  // 목록에 최신이 들어 있으면 뺀다 · 0개면 최신 한 줄만(05 40-9)
  const rows = items.filter((i) => i.href !== latest.href)
  const head = (
    <div className="kui-latest-head">
      <Heading id={titleId} className="kui-latest-title">
        {title}
      </Heading>
      <AppLink href={latest.href} className="kui-latest-link">
        {latest.title}
      </AppLink>
      {rows.length > 0 && (
        <HeroDisclosure.Trigger
          className="kui-latest-toggle"
          aria-label={
            open
              ? copy.disclosure.collapseLabel(title)
              : copy.disclosure.expandLabel(title)
          }
          data-print-hide=""
        >
          <StableLabel
            labels={[copy.disclosure.expand, copy.disclosure.collapse]}
          >
            {open ? copy.disclosure.collapse : copy.disclosure.expand}
          </StableLabel>
          <HeroDisclosure.Indicator className="kui-fold-chevron" />
        </HeroDisclosure.Trigger>
      )}
    </div>
  )
  // 바깥 상자가 부모 폭을 재는 컨테이너(판의 여백을 빼지 않고 부모 560을 본다)
  return (
    <div className="kui-latest-box">
      <section
        {...domProps(rest)}
        data-slot="latest-fold"
        className="kui-latest"
        aria-labelledby={titleId}
      >
        <HeroDisclosure
          className="kui-latest-fold"
          isExpanded={open}
          onExpandedChange={setOpen}
        >
          {head}
          {rows.length > 0 && (
            <HeroDisclosure.Content className="kui-fold-panel">
              <HeroDisclosure.Body className="kui-latest-body">
                <ul className="kui-latest-list">
                  {rows.map((r) => (
                    <li key={r.href}>
                      <AppLink href={r.href} className="kui-latest-row">
                        <span className="kui-latest-name">
                          {r.mark}
                          <span className="kui-latest-text">{r.title}</span>
                        </span>
                        <span className="kui-latest-date">{r.date}</span>
                      </AppLink>
                    </li>
                  ))}
                </ul>
                {more && (
                  <AppLink href={more.href} className="kui-latest-more">
                    {more.label}
                    <ArrowRight aria-hidden="true" />
                  </AppLink>
                )}
              </HeroDisclosure.Body>
            </HeroDisclosure.Content>
          )}
        </HeroDisclosure>
      </section>
    </div>
  )
}
