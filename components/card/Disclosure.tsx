"use client"

// 51 Disclosure · DisclosureGroup · LatestFold — 펼치는 카드 · 공지 접기(명세 40의 51 · 05 40-7 · 40-8 · 40-9)
// line = HeroUI Accordion · card · divided = details/summary(자바스크립트 없이 열림) · Disclosure · LatestFold = HeroUI Disclosure
// 펼침 모션은 모든 variant가 같은 값(150ms · card.css 「51 펼침 모션」). card · divided는 line(HeroUI Accordion ·
// react-aria useDisclosure)과 같은 법: 자바스크립트가 펼친 안의 높이를 측정해 주고 CSS가 높이 · 투명도를 전환한다(세 엔진).
// ::details-content + interpolate-size는 Chromium만이라 쓰지 않는다. 자바스크립트가 없으면 모션 없이 열림
// 원본: 대런 웹 components/home/notice-fold.tsx:29-109 · app/(site)/faq/page.tsx:67-90 · components/kit/narrow-fold.tsx:19-75 · 복원-D:250-252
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
import { SrGap } from "../core/sr-gap.tsx"
import type { HeadingLevel } from "./Panel.tsx"
import { observeSize } from "../core/observe-size.ts"

type Keys = Iterable<string>
type GroupValue = {
  variant: "line" | "card" | "divided"
  open?: Set<string>
  toggle?: (id: string, on: boolean) => void
  headingLevel: HeadingLevel
}
const GroupContext = createContext<GroupValue>({
  variant: "line",
  headingLevel: 3,
})

export type DisclosureGroupProps = DomProps & {
  /** line = 상세 아래 내용 · card = 질문마다 흰 패널 · divided = 구분선만(그룹 사이 선 · 헤더 600). 펼침 모션은 모든 variant 같음(150ms) */
  variant?: "line" | "card" | "divided"
  /** 펼친 것 — 조절할 때(card · divided는 details의 open) */
  expandedKeys?: Keys
  defaultExpandedKeys?: Keys
  onExpandedChange?: (keys: Set<string>) => void
  /** line만 — card · divided는 늘 여럿을 함께 펼칠 수 있다 */
  allowsMultipleExpanded?: boolean
  /** 헤더의 제목 단계(line) */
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
  if (variant !== "line") {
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
          {...domProps(rest, "disclosure-group")}
          data-variant={variant}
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
        {...domProps(rest, "disclosure-group")}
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
  if (g.variant !== "line") {
    const isOpen = g.open?.has(id) ?? false
    return (
      <FoldDetails
        rest={rest}
        isOpen={isOpen}
        isDisabled={isDisabled}
        onToggle={(on) => {
          if (on !== isOpen) g.toggle?.(id, on)
        }}
        head={
          <span className="kui-faq-head">
            {meta && (
              <>
                <span className="kui-fold-meta">{meta}</span>
                <SrGap />
              </>
            )}
            <span className="kui-faq-title">{title}</span>
          </span>
        }
      >
        {children}
      </FoldDetails>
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
            {meta && (
              <>
                <span className="kui-fold-meta">{meta}</span>
                <SrGap />
              </>
            )}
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

/** 전환 시간(ms) — 계산된 transition-duration 가운데 가장 긴 것. 모션 줄이기(base.css 0.01ms · variant의 none)면 0 */
const motionMs = (el: Element) => {
  const ms = Math.max(
    ...getComputedStyle(el)
      .transitionDuration.split(",")
      .map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000))
  )
  return ms >= 1 ? ms : 0
}

/**
 * card · divided의 한 항목 — details/summary(자바스크립트 없이 열림). 펼친 안(.kui-faq-panel)에 전환이 있으면(동작 줄이기가 아닐 때) 누를 때
 * 높이를 측정해 0 ↔ 내용 높이로 옮긴다: 열 때는 바로 open을 켜고 높이 0에서, 접을 때는 모션이 끝난 뒤 open을 끈다(그동안 data-closing —
 * 꺾쇠가 함께 돈다). 움직이는 동안만 펼친 안을 자른다(data-moving — 다 펼치면 안의 포커스 링이 잘리지 않게)
 */
function FoldDetails({
  rest,
  isOpen,
  isDisabled,
  onToggle,
  head,
  children,
}: {
  rest: object
  isOpen: boolean
  isDisabled: boolean
  onToggle: (on: boolean) => void
  head: ReactNode
  children: ReactNode
}) {
  const det = useRef<HTMLDetailsElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const run = useRef(0)
  const move = (open: boolean) => {
    const d = det.current
    const p = panel.current
    if (!d || !p) return false
    const ms = motionMs(p)
    if (!ms) return false
    const n = ++run.current
    const from = d.open ? p.getBoundingClientRect().height : 0
    if (open) {
      delete d.dataset.closing
      d.open = true
    } else d.dataset.closing = ""
    p.dataset.moving = ""
    // 처음 값은 전환 없이 놓는다 — 투명도 1 → 0을 전환으로 놓으면 곧 0 → 1로 돌아가 「되돌림」으로 계산해 모션이 지워진다(세 엔진에서 잼)
    const fromOpacity = open && from === 0 ? "0" : getComputedStyle(p).opacity
    p.style.transition = "none"
    p.style.height = `${from}px`
    p.style.opacity = fromOpacity
    void p.offsetHeight
    p.style.transition = ""
    // 안(.kui-faq-body)의 높이 — 펼친 안의 높이와 따로 정해진다
    const to = open
      ? (p.firstElementChild?.getBoundingClientRect().height ?? 0)
      : 0
    p.style.height = `${to}px`
    p.style.opacity = open ? "1" : "0"
    const done = () => {
      if (n !== run.current) return
      p.removeEventListener("transitionend", onEnd)
      clearTimeout(timer)
      if (!open) {
        d.open = false
        delete d.dataset.closing
      }
      // 남긴 값은 전환 없이 제거한다 — 접힌 안의 투명도 0 → 1이 전환으로 남아 파이어폭스에서 멈춘 채 남았다(잼)
      p.style.transition = "none"
      p.style.height = ""
      p.style.opacity = ""
      void getComputedStyle(p).opacity
      p.removeAttribute("style")
      delete p.dataset.moving
    }
    const onEnd = (e: TransitionEvent) => {
      if (e.target === p && e.propertyName === "height") done()
    }
    p.addEventListener("transitionend", onEnd)
    // transitionend가 오지 않는 때(높이가 그대로 · 탭이 숨음)도 끝낸다
    const timer = setTimeout(done, ms + 100)
    return true
  }
  return (
    <li {...domProps(rest)} className="kui-faq-item">
      <details
        ref={det}
        open={isOpen}
        data-disabled={isDisabled || undefined}
        onToggle={(e) => onToggle(e.currentTarget.open)}
      >
        <summary
          aria-disabled={isDisabled || undefined}
          onClick={(e) => {
            if (isDisabled) {
              e.preventDefault()
              return
            }
            const d = det.current
            // 접는 중에 다시 누르면 펼침으로 돌린다
            const open = !d?.open || d.dataset.closing !== undefined
            if (move(open)) e.preventDefault()
          }}
        >
          {head}
          <ChevronDown className="kui-fold-chevron" aria-hidden="true" />
        </summary>
        <div ref={panel} className="kui-faq-panel">
          <div className="kui-faq-body">{children}</div>
        </div>
      </details>
    </li>
  )
}

export type DisclosureProps = DomProps & {
  /** 헤더 첫 줄 — 제목(headingLevel) 안 펼치기 버튼의 글이자 이름 */
  title: ReactNode
  /** 둘째 줄(값이 보임) */
  subtitle?: ReactNode
  headingLevel?: HeadingLevel
  isExpanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  isDisabled?: boolean
  /** 부모 너비가 이 값보다 좁을 때만 접는다(05 40-7) — 넓으면 버튼 없이 늘 펼침. 서버는 펼쳐 그린다 */
  collapseBelow?: 768 | 1024
  children: ReactNode
}

/** 두 줄 헤더 하나 */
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
  // 좁은 너비에서만 접는 영역 — 하이드레이션 전에는 펼친 채(서버 · 자바스크립트 꺼짐), 하이드레이션 후 너비를 측정해 정한다
  const [wide, setWide] = useState<boolean | null>(null)
  const [userOpen, setUserOpen] = useState<boolean | null>(null)
  useEffect(() => {
    const el = root.current
    if (!collapseBelow || !el) return
    const measure = () => setWide(el.clientWidth >= collapseBelow)
    measure()
    return observeSize(el, measure)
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
        {...domProps(rest, "disclosure")}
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
              {subtitle && (
                <>
                  <SrGap />
                  <span className="kui-fold-sub">{subtitle}</span>
                </>
              )}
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
  /** 게시일이 가장 늦은 것(앱이 골라 전달) */
  latest: { title: string; href: string }
  /** 펼치면 보이는 목록 — latest와 같은 href는 빠지고, 남는 것이 없으면 펼치기 버튼이 없다 */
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
  // 목록에 최신이 들어 있으면 뺀다 · 0개면 최신 한 항목만(05 40-9)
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
  // 바깥 상자가 부모 너비를 측정하는 컨테이너(패널의 여백을 빼지 않고 부모 560을 본다)
  return (
    <div className="kui-latest-box">
      <section
        {...domProps(rest, "latest-fold")}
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
