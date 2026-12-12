"use client"

// 91 슬라이드(가로 스크롤 줄) — 가로 스크롤 스냅 + 이전 · 다음 버튼 + 점. 대런 웹 components/kit/rail.tsx:35-270
// 자동으로 슬라이드하지 않는다(WCAG 2.2.2) · 버튼은 한 화면씩 · 끝에 닿은 버튼은 aria-disabled(포커스가 남는다) · 다 들어가면 버튼 · 점을 그리지 않는다
// 터치 = (hover: none)에서는 점만(점이 없으면 버튼) · 점은 20까지, 넘으면 「n / m」(05 40-21)
// 항목 너비(itemSize · D9 · 결정 115): sm 160(데모 91) · md 200 · lg 240(94 CardGrid md · lg의 640 이상 최소 너비) — 고정 너비이라 끝 항목이 잘려 보여 넘길 것이 있음을 알림
//   (Material 3 Carousel 「uncontained」) · full = 한 항목이 줄 너비 전체(배너 — 사이 0 · 한 번에 한 항목씩 멈춤 scroll-snap-stop)
// 앞뒤 화살표(controls="sides" · D9): 줄 양 끝 위에 겹친 이전 · 다음(90 Gallery의 화살표 형태 그대로). 차례는 이전 → 다음 → 줄(헤더 버튼과 같음).
//   끝에 닿은 쪽은 aria-disabled로 포커스는 남기고, 포커스가 없으면 숨긴다(항목을 가리지 않게)
// 역할: 제목으로 이름 붙은 region(section) + 포커스 받는 목록(이름 rail.list). 항목이 모두 DOM에 있고 목록으로 읽히는 가로 스크롤 줄이라
//   APG Carousel(슬라이드 group · roledescription)을 쓰지 않는다 — 캐러셀이라 밝히고 슬라이드 역할을 빠뜨리던 패턴을 제거(D5 찾은 것 7 · 22)
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  Children,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { buttonAttrs } from "../button/attrs.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { observeSize } from "../core/observe-size.ts"

const MAX_DOTS = 20

export type RailProps = DomProps & {
  title: ReactNode
  /** 기본 2 */
  headingLevel?: 2 | 3 | 4
  description?: ReactNode
  /** 제목 줄 오른쪽(「모두 보기」 링크) */
  action?: ReactNode
  /** 버튼 이름 앞말 — 없으면 글 제목, 그것도 없으면 「슬라이드」 */
  label?: string
  /** 이전 · 다음 위치 — header 제목 줄 오른쪽 · footer 줄 아래(이전 · 점 · 다음) · sides 줄 양 끝 위에 겹침 */
  controls?: "header" | "footer" | "sides"
  /** 항목 너비 — sm 160 · md 200 · lg 240 · full 줄 너비 전체(한 항목씩 — 배너) */
  itemSize?: "sm" | "md" | "lg" | "full"
  /** 이전 · 다음 버튼(기본 켬 — 터치에서는 점만) */
  hasControls?: boolean
  hasDots?: boolean
  /** 항목마다 li */
  children: ReactNode
}

type View = { page: number; pages: number; start: boolean; end: boolean }

export function Rail({
  title,
  headingLevel = 2,
  description,
  action,
  label,
  controls = "header",
  itemSize = "sm",
  hasControls = true,
  hasDots = true,
  children,
  ...rest
}: RailProps) {
  const copy = useCopy()
  const id = useId()
  const ref = useRef<HTMLUListElement>(null)
  const items = Children.toArray(children)
  const name = label ?? (typeof title === "string" ? title : copy.rail.fallback)
  const [view, setView] = useState<View>({
    page: 0,
    pages: 1,
    start: true,
    end: true,
  })

  const measure = useCallback(() => {
    const el = ref.current
    // 너비 0(접힌 영역 안)은 측정하지 않는다 — 나누면 페이지 수가 무한대(대런 :89-93)
    if (!el || el.clientWidth <= 0) return
    const width = el.clientWidth
    const max = el.scrollWidth - width
    const pages = max <= 4 ? 1 : Math.ceil(el.scrollWidth / width - 0.05)
    const start = el.scrollLeft <= 4
    const end = el.scrollLeft >= max - 4
    const page = end
      ? pages - 1
      : Math.min(pages - 1, Math.round(el.scrollLeft / width))
    setView((v) =>
      v.page === page && v.pages === pages && v.start === start && v.end === end
        ? v
        : { page, pages, start, end }
    )
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    return observeSize(el, measure)
  }, [measure])
  // 항목 수가 바뀌면 다시 측정한다(줄 너비는 그대로라 관찰이 호출하지 않는다)
  useEffect(measure, [measure, items.length])

  if (!items.length) return null

  const go = (page: number) => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({
      left: Math.max(0, Math.min(max, page * el.clientWidth)),
      behavior: reduce ? "auto" : "smooth",
    })
  }
  const many = view.pages > 1
  const showButtons = hasControls && many
  const arrow = buttonAttrs({ variant: "outline", isIconOnly: true })
  const H = `h${headingLevel}` as "h2" | "h3" | "h4"
  const prev = (
    <button
      type="button"
      {...arrow}
      aria-label={copy.rail.prev(name)}
      aria-controls={`${id}-list`}
      aria-disabled={view.start || undefined}
      data-slot="rail-prev"
      data-side={controls === "sides" ? "start" : undefined}
      className="kui-button kui-rail-arrow"
      onClick={() => !view.start && go(view.page - 1)}
    >
      <span className="kui-button-icon" aria-hidden="true">
        <ChevronLeft />
      </span>
    </button>
  )
  const next = (
    <button
      type="button"
      {...arrow}
      aria-label={copy.rail.next(name)}
      aria-controls={`${id}-list`}
      aria-disabled={view.end || undefined}
      data-slot="rail-next"
      data-side={controls === "sides" ? "end" : undefined}
      className="kui-button kui-rail-arrow"
      onClick={() => !view.end && go(view.page + 1)}
    >
      <span className="kui-button-icon" aria-hidden="true">
        <ChevronRight />
      </span>
    </button>
  )
  const dots =
    hasDots && many ? (
      view.pages <= MAX_DOTS ? (
        <div
          role="group"
          aria-label={copy.rail.pages(name)}
          data-slot="rail-dots"
          className="kui-rail-dots"
        >
          {Array.from({ length: view.pages }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={copy.rail.page(i + 1)}
              aria-current={i === view.page ? "true" : undefined}
              className="kui-rail-dot"
              onClick={() => go(i)}
            >
              <span className="kui-rail-mark" aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <p data-slot="rail-count" className="kui-rail-count">
          <span className="kui-sr-only">{copy.rail.pages(name)}</span>
          {view.page + 1} / {view.pages}
        </p>
      )
    ) : null

  const list = (
    <ul
      id={`${id}-list`}
      ref={ref}
      tabIndex={0}
      aria-label={copy.rail.list(name)}
      onScroll={measure}
      className="kui-rail-list"
      data-slot="rail-list"
    >
      {items.map((child, i) => (
        <li key={i} className="kui-rail-item">
          {child}
        </li>
      ))}
    </ul>
  )
  return (
    <section
      {...domProps(rest, "rail")}
      aria-labelledby={`${id}-title`}
      data-controls={controls}
      data-item-size={itemSize}
      data-touch-buttons={!hasDots || undefined}
      className="kui-rail"
    >
      <div className="kui-rail-head">
        <div className="kui-rail-intro">
          <H id={`${id}-title`} className="kui-rail-title">
            {title}
          </H>
          {description && (
            <div className="kui-rail-description">{description}</div>
          )}
        </div>
        {(action || (controls === "header" && showButtons)) && (
          <div className="kui-rail-controls" data-slot="rail-controls">
            {action}
            {controls === "header" && showButtons && (
              <span className="kui-rail-buttons">
                {prev}
                {next}
              </span>
            )}
          </div>
        )}
      </div>
      {controls === "sides" ? (
        // 화살표가 줄 앞 — Tab이 이전 → 다음 → 줄(카드를 다 지나야 다음에 닿지 않게)
        <div className="kui-rail-track" data-slot="rail-track">
          {showButtons && (
            <span className="kui-rail-buttons">
              {prev}
              {next}
            </span>
          )}
          {list}
        </div>
      ) : (
        list
      )}
      {controls === "footer" && many && (showButtons || dots) ? (
        <div className="kui-rail-foot" data-slot="rail-foot">
          {showButtons && <span className="kui-rail-buttons">{prev}</span>}
          {dots}
          {showButtons && <span className="kui-rail-buttons">{next}</span>}
        </div>
      ) : (
        dots
      )}
    </section>
  )
}
