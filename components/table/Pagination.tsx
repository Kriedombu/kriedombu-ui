"use client"

// 41 Pagination — 페이지 번호를 링크로(명세 30의 41 · 05 30-4 · 30-9 · 30-10 · 30-11 · 30-12 · 70-7)
// HeroUI Pagination의 뼈대(nav · ul · li · 요약)만 쓰고 칸은 앱 링크 — Pagination.Link는 단추라 주소가 없다(대런 웹 kit/page-links.tsx:2-3)
// 원본: 대런 웹 kit/page-links.tsx:17-143 · 어드민 kit/pagination.tsx:20-181 · 견본 되살림-B.jsx:170-199 · 부품.css:323-325
import { Pagination as HeroPagination } from "@heroui/react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { hrefWith, type QueryRecord } from "../behavior/list-query.ts"
import { Select } from "../choice/Select.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type PaginationProps = DomProps & {
  /** 지금 페이지 — 0 · 음수 · 글자는 1(05 30-11) */
  page: number
  /** 한 페이지 줄 수 */
  size: number
  total: number
  /** 서버 컴포넌트에서 — 지금 경로와 조건. 1페이지는 page를 뺀다 */
  path?: string
  query?: QueryRecord
  pageParam?: string
  /** 클라이언트에서 — 페이지마다 주소 */
  hrefFor?: (page: number) => string
  /** 한 화면에 둘이면 다르게 */
  label?: string
  /** 요약의 단위(기본 「건」) */
  unit?: string
  /** 지금 앞뒤 번호 수 */
  siblings?: number
  /** 같은 탭 이동만(보조 글쇠 · 가운데 단추는 부르지 않음) */
  onNavigate?: (page: number, event: MouseEvent<HTMLAnchorElement>) => void
  /** 넘긴 뒤 맨 위를 맞출 목록 — 없으면 문서 순서로 바로 앞의 39 · 42 */
  scrollTargetId?: string
  /** 줄 수 선택(05 30-5 · 30-9) — 바꾸면 1페이지 · 자리 유지 · replace */
  pageSizes?: readonly number[]
  sizeParam?: string
  onSizeChange?: (size: number) => void
}

/** 보일 번호 — 처음 · 끝 · 지금 앞뒤 siblings. 한 칸만 비면 그 번호, 더 비면 줄임 */
export function pageWindow(page: number, count: number, siblings = 1) {
  const keep = new Set([1, count])
  for (let p = page - siblings; p <= page + siblings; p++)
    if (p >= 1 && p <= count) keep.add(p)
  const sorted = [...keep].sort((a, b) => a - b)
  const out: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1]
    if (i && p - prev === 2) out.push(p - 1)
    else if (i && p - prev > 2) out.push("gap")
    out.push(p)
  })
  return out
}

const LISTS =
  '[data-slot="data-table"], [data-slot="list"], [data-slot="line-card-list"], [data-slot="undo-list"]'

/** 바로 앞(문서 순서)의 목록 맨 위로 — 맨 위가 화면 위(scroll-padding-top)보다 올라가 있을 때만(대런 pagination.tsx:35-48).
 *  웹킷의 scrollIntoView는 scroll-padding-top을 덜 둬 맨 위가 붙은 머리글 밑에 들어가 — 문서 스크롤이면 그 줄에 맞춘다 */
function toListTop(from: HTMLElement | null, id?: string) {
  if (!from) return
  const target = id
    ? document.getElementById(id)
    : [...document.querySelectorAll<HTMLElement>(LISTS)]
        .filter(
          (t) =>
            t.compareDocumentPosition(from) & Node.DOCUMENT_POSITION_FOLLOWING
        )
        .at(-1)
  if (!target) return
  const pad =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  if (target.getBoundingClientRect().top >= pad) return
  target.scrollIntoView({ block: "start" })
  const off = target.getBoundingClientRect().top - pad
  if (Math.abs(off) >= 1) window.scrollBy({ top: off, behavior: "instant" })
}

const plain = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

export function Pagination({
  page: rawPage,
  size,
  total,
  path,
  query,
  pageParam = "page",
  hrefFor,
  label,
  unit,
  siblings = 1,
  onNavigate,
  scrollTargetId,
  pageSizes,
  sizeParam = "size",
  onSizeChange,
  ...rest
}: PaginationProps) {
  const copy = useCopy().pagination
  const root = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  /** 누른 뒤 지킬 문서 자리 — 웹킷에서 Next가 새 페이지를 그리며 문서를 맨 위로 옮긴다(scroll={false}여도 · 잼 2026-11-27) */
  const keep = useRef<number | null>(null)
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const count = size > 0 ? Math.max(1, Math.ceil(total / size)) : 1
  const over = page > count
  const at = Math.min(page, count)
  const u = unit ?? copy.unit

  // 새 페이지가 그려진 그 자리(칠하기 전)에서 누른 때 정한 자리로 — 목록 맨 위 또는 그대로(명세 41 동작)
  useLayoutEffect(() => {
    const y = keep.current
    keep.current = null
    if (y !== null && Math.abs(window.scrollY - y) >= 1)
      window.scrollTo({ top: y, behavior: "instant" })
  }, [page])

  // 눌러서 그 링크가 사라지면(끝 페이지의 다음) 초점을 지금 페이지로(되살림-B 173-174)
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const now = document.activeElement
    if (now && now !== document.body && now.isConnected) return
    const here = [
      ...(root.current?.querySelectorAll<HTMLElement>(
        '[aria-current="page"], .kui-pager-now'
      ) ?? []),
    ].find((e) => e.offsetParent)
    here?.focus()
  }, [page])

  if (!over && count <= 1 && !(pageSizes && total > 0)) return null

  const href = (p: number) =>
    hrefFor
      ? hrefFor(p)
      : hrefWith(
          path ?? "",
          query ?? {},
          { [pageParam]: p > 1 ? String(p) : null },
          { keepPage: true }
        )
  const go = (p: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!plain(e)) return
    moved.current = true
    onNavigate?.(p, e)
    toListTop(root.current, scrollTargetId)
    keep.current = window.scrollY
  }
  const link = (
    p: number,
    children: ReactNode,
    extra: Record<string, unknown> = {}
  ) => (
    <AppLink
      href={href(p)}
      scroll={false}
      prefetch={false}
      onClick={go(p)}
      className="kui-pager-link"
      {...extra}
    >
      {children}
    </AppLink>
  )
  const prevIn = (
    <>
      <ChevronLeft size={16} aria-hidden="true" />
      {copy.prev}
      <span className="kui-sr-only">{copy.pageSuffix}</span>
    </>
  )
  const nextIn = (
    <>
      {copy.next}
      <span className="kui-sr-only">{copy.pageSuffix}</span>
      <ChevronRight size={16} aria-hidden="true" />
    </>
  )
  // 첫 페이지의 이전 · 끝 페이지의 다음은 자리만 남기고 감춘다(흐리면 대비 2.52 — page-links.tsx:6)
  const spot = (children: ReactNode) => (
    <span className="kui-pager-link" data-spot="" aria-hidden="true">
      {children}
    </span>
  )
  const prev =
    at > 1 && !over
      ? link(page - 1, prevIn, { "data-nav": "" })
      : over
        ? link(count, prevIn, { "data-nav": "" })
        : spot(prevIn)
  const next =
    at < count && !over
      ? link(page + 1, nextIn, { "data-nav": "" })
      : spot(nextIn)
  const fmt = (n: number) => n.toLocaleString("ko-KR")

  const numbers =
    count > 1 ? (
      <HeroPagination.Content className="kui-pager-list" data-wide="">
        <HeroPagination.Item className="kui-pager-item">
          {prev}
        </HeroPagination.Item>
        {pageWindow(at, count, siblings).map((p, i) =>
          p === "gap" ? (
            <HeroPagination.Item key={`gap-${i}`} className="kui-pager-item">
              <span className="kui-pager-gap" aria-hidden="true">
                …
              </span>
            </HeroPagination.Item>
          ) : (
            <HeroPagination.Item key={p} className="kui-pager-item">
              {link(
                p,
                <span className="kui-pager-num" data-text={fmt(p)}>
                  {fmt(p)}
                </span>,
                {
                  "aria-label": copy.page(p),
                  "aria-current": p === page ? "page" : undefined,
                }
              )}
            </HeroPagination.Item>
          )
        )}
        <HeroPagination.Item className="kui-pager-item">
          {next}
        </HeroPagination.Item>
      </HeroPagination.Content>
    ) : null
  const narrow =
    count > 1 ? (
      <HeroPagination.Content className="kui-pager-list" data-narrow="">
        <HeroPagination.Item className="kui-pager-item">
          {prev}
        </HeroPagination.Item>
        <HeroPagination.Item className="kui-pager-item">
          <span className="kui-pager-now" tabIndex={-1}>
            <span className="kui-sr-only">{copy.of(count)}</span>
            {fmt(at)}
            <span aria-hidden="true"> / {fmt(count)}</span>
            <span className="kui-sr-only">{copy.pageSuffix}</span>
          </span>
        </HeroPagination.Item>
        <HeroPagination.Item className="kui-pager-item">
          {next}
        </HeroPagination.Item>
      </HeroPagination.Content>
    ) : over ? (
      <HeroPagination.Content className="kui-pager-list" data-both="">
        <HeroPagination.Item className="kui-pager-item">
          {link(1, copy.firstPage, { "data-nav": "" })}
        </HeroPagination.Item>
      </HeroPagination.Content>
    ) : null

  const sizeHref = (v: number) =>
    hrefWith(
      path ?? "",
      query ?? {},
      { [sizeParam]: String(v), [pageParam]: null },
      { keepPage: true }
    )
  const a = total === 0 ? 0 : (page - 1) * size + 1
  const b = Math.min(page * size, total)
  return (
    <div
      {...domProps(rest)}
      ref={root}
      data-slot="pagination"
      className="kui-pager-box"
    >
      <HeroPagination
        aria-label={label ?? copy.label}
        data-slot="pagination-nav"
        className="kui-pager"
      >
        <HeroPagination.Summary className="kui-pager-summary">
          <span>
            {over ? copy.missing(total, u) : copy.summary(a, b, total, u)}
          </span>
          {pageSizes && pageSizes.length > 0 && (
            <span className="kui-pager-size">
              <Select
                label={copy.size}
                isLabelHidden
                width="fit"
                options={pageSizes.map((v) => ({
                  value: String(v),
                  label: copy.sizeOption(v),
                }))}
                value={String(size)}
                onChange={(v) => {
                  if (!v) return
                  const n = Number(v)
                  if (onSizeChange) return onSizeChange(n)
                  root.current
                    ?.querySelector<HTMLAnchorElement>(`a[data-size-to="${n}"]`)
                    ?.click()
                }}
              />
              {!onSizeChange && path !== undefined && (
                <span hidden>
                  {pageSizes.map((v) => (
                    <AppLink
                      key={v}
                      href={sizeHref(v)}
                      replace
                      scroll={false}
                      prefetch={false}
                      tabIndex={-1}
                      data-size-to={v}
                    />
                  ))}
                </span>
              )}
            </span>
          )}
        </HeroPagination.Summary>
        {numbers}
        {narrow}
      </HeroPagination>
    </div>
  )
}
