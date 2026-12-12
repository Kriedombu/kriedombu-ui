"use client"

import { useState } from "react"
import { AppLink, Button, SegmentedControl } from "kriedombu-ui"
import {
  hrefWith,
  keepFor,
  listBack,
  pageCountOf,
  pageOf,
  useInstantSearch,
  useSearchField,
  useSearchText,
  withFrom,
  type QueryRecord,
} from "kriedombu-ui/app"
import {
  ListPending,
  ListQueryProvider,
  useListQuery,
} from "kriedombu-ui/app/next"

import { Section } from "./_section"
import { SrGap } from "./_sr-gap"
import { TestOut } from "./_test-out"

const SIZE = 10
const NAMES = [
  "이중골 택배 박스",
  "원두 1kg",
  "종이컵 6.5온스",
  "커피 필터",
  "보냉 가방",
  "포장 테이프 48mm",
  "완충재 롤",
]
type Row = { id: string; name: string; status: "wait" | "ship" | "done" }
/** 37행 — 완료는 6행(한 페이지 안: 브라우저에서 거름) */
const ROWS: Row[] = Array.from({ length: 37 }, (_, i) => ({
  id: `ORD-${String(i + 1).padStart(4, "0")}`,
  name: NAMES[i % NAMES.length],
  status: i < 6 ? "done" : i % 2 ? "wait" : "ship",
}))
const STATUS = [
  { value: "all", label: "전체" },
  { value: "wait", label: "대기" },
  { value: "ship", label: "배송 중" },
  { value: "done", label: "완료" },
]
const FIELDS = [
  { value: "all", label: "전체" },
  { value: "name", label: "상품명" },
  { value: "id", label: "주문번호" },
]
const match = (r: Row, q: string, field?: string) =>
  field === "id"
    ? r.id.includes(q)
    : field === "name"
      ? r.name.includes(q)
      : r.name.includes(q) || r.id.includes(q)

/** 순수 함수의 값(UC-101-04 · 05 · 11) — 테스트가 읽는다 */
const PURE: [string, string][] = [
  ["href-empty", hrefWith("/l", { page: "3", status: "wait" }, { q: "" })],
  [
    "href-sort-default",
    hrefWith("/l", {}, { sort: "new" }, { sortDefault: "new" }),
  ],
  [
    "href-all",
    hrefWith("/l", {}, { status: "" }, { defaults: { status: "wait" } }),
  ],
  [
    "href-default",
    hrefWith("/l", {}, { status: "wait" }, { defaults: { status: "wait" } }),
  ],
  ["href-page-1", hrefWith("/l", { status: "ship" }, { page: "1" })],
  [
    "page-of",
    [undefined, "", "0", "-1", "abc", "1.5", "2.7", "3"]
      .map((v) => pageOf({ page: v }))
      .join(","),
  ],
  [
    "page-count",
    [
      { total: 0, size: 10 },
      { total: 37, size: 10 },
      { total: 5, size: 0 },
    ]
      .map(pageCountOf)
      .join(","),
  ],
  [
    "keep-for",
    JSON.stringify(
      keepFor({ q: "원두", page: "2", status: "ship", sort: "name" })
    ),
  ],
  [
    "keep-for-state",
    JSON.stringify(
      keepFor({ q: "원두", state: "empty", status: "ship" }, "q", [
        "page",
        "state",
      ])
    ),
  ],
  [
    "list-back",
    [
      "/l?status=ship",
      "https://evil.com/l",
      "//evil.com/l",
      "/other?status=ship",
      undefined,
    ]
      .map((v) => listBack(v, "/l"))
      .join(" "),
  ],
  ["with-from", withFrom("/d/1", "/l", "status=ship")],
  ["with-from-none", withFrom("/d/1", "/l", "")],
]

function List() {
  const [log, setLog] = useState<string[]>([])
  /** 필터 · 정렬의 기록 — 데모는 ?history=push로 어드민 패턴을 본다(앱이 훅에 고른 기록을 준다) */
  const { params } = useListQuery()
  const history = params.get("history") === "push" ? "push" : "replace"
  const query = useListQuery({ sortDefault: "new", history })
  const { set } = query
  const status = params.get("status") ?? "all"
  const sort = params.get("sort") ?? "new"
  const q = params.get("q") ?? ""
  const field = useSearchField(params.get("field") ?? undefined)
  const record: QueryRecord = Object.fromEntries(params)

  const byStatus = ROWS.filter((r) => status === "all" || r.status === status)
  const served = (
    q ? byStatus.filter((r) => match(r, q, field.field)) : byStatus
  ).toSorted((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name) : b.id.localeCompare(a.id)
  )
  const pages = pageCountOf({ total: served.length, size: SIZE })
  const page = Math.min(pageOf(record), pages)
  const pageRows = served.slice((page - 1) * SIZE, page * SIZE)

  const instant = useInstantSearch({
    rows: pageRows,
    total: served.length,
    size: SIZE,
    currentQ: q || undefined,
    localMatch: (r: Row, s: string) => match(r, s, field.field),
    onServer: (s) => set({ q: s || null }),
  })
  const { text, inputRef, onChange, onCompositionEnd, flush, clear, cancel } =
    useSearchText({
      value: q,
      field: field.value,
      onInstant: (s) => {
        setLog((l) => [...l, s])
        instant.onInput(s)
      },
    })

  return (
    <div className="demo-col" data-testid="list">
      <div className="demo-row">
        <SegmentedControl
          data-testid="status"
          aria-label="상태"
          options={STATUS}
          value={status}
          onChange={(v) => set({ status: v === "all" ? null : v })}
        />
        <Button
          variant="outline"
          data-testid="sort"
          onPress={() => set({ sort: sort === "name" ? "new" : "name" })}
        >
          {sort === "name" ? "최신순으로" : "이름순으로"}
        </Button>
        <ListPending data-testid="pending" />
      </div>
      <form
        method="get"
        action="/parts/list-query"
        className="demo-row"
        data-testid="search-form"
        onSubmit={(e) => {
          e.preventDefault()
          flush()
        }}
      >
        {Object.entries(keepFor(record, "q", ["page", "state"])).map(
          ([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          )
        )}
        <SegmentedControl
          data-testid="field"
          aria-label="검색 종류"
          options={FIELDS}
          value={field.value}
          onChange={(f) => {
            if (!f) return
            field.change(f, text.trim(), (p) => {
              cancel(p.q)
              set(p)
            })
          }}
        />
        <label className="demo-col" style={{ gap: 4 }}>
          검색어
          <input
            ref={inputRef}
            name="q"
            data-slot="demo-input"
            data-testid="q"
            className="w-full border px-2 py-1"
            style={{ minHeight: 32 }}
            value={text}
            onChange={(e) => onChange(e.currentTarget.value)}
            onCompositionEnd={onCompositionEnd}
            onKeyDown={(e) => {
              if (e.key === "Escape") clear()
            }}
          />
        </label>
        <Button type="submit" variant="outline" data-testid="submit">
          검색
        </Button>
      </form>
      <p data-testid="count">
        {instant.total}건 · {page}/{pages} 페이지
        {instant.localQ ? ` · 브라우저에서 거름 「${instant.localQ}」` : ""}
      </p>
      <ul data-testid="rows" className="demo-col" style={{ gap: 4 }}>
        {instant.rows.map((r) => (
          <li key={r.id}>
            <AppLink
              href={withFrom(
                `/parts/aria-router`,
                "/parts/list-query",
                params.toString()
              )}
              style={{ display: "inline-block", minHeight: 24 }}
            >
              {r.id}
            </AppLink>{" "}
            <SrGap />
            {r.name} · {STATUS.find((s) => s.value === r.status)?.label}
          </li>
        ))}
      </ul>
      <nav aria-label="페이지" className="demo-row">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <Button
            key={n}
            size="sm"
            variant={n === page ? "primary" : "outline"}
            aria-current={n === page ? "page" : undefined}
            data-testid={`page-${n}`}
            onPress={() => set({ page: String(n) })}
          >
            {n}
          </Button>
        ))}
        <AppLink
          href={query.hrefWith({ page: String(Math.min(page + 1, pages)) })}
          scroll={false}
          style={{ display: "inline-block", minHeight: 24 }}
          data-testid="next-link"
        >
          다음 페이지 링크
        </AppLink>
      </nav>
      <div className="demo-row">
        <Button
          variant="ghost"
          size="sm"
          data-testid="outside-q"
          onPress={() => set({ q: "박스" })}
        >
          주소 검색어를 「박스」로
        </Button>
        <TestOut data-testid="instant-log">{log.join("|")}</TestOut>
        <TestOut data-testid="href">{query.hrefWith({ q: "커피" })}</TestOut>
      </div>
    </div>
  )
}

export default function ListQueryDemo() {
  return (
    <>
      <Section id="pure" title="순수 함수의 값">
        <dl data-testid="pure" className="demo-col" style={{ gap: 4 }}>
          {PURE.map(([k, v]) => (
            <div key={k} className="demo-row">
              <dt>{k}</dt>
              <dd data-key={k} style={{ margin: 0, overflowWrap: "anywhere" }}>
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section id="list" title="목록 — 조건 · 검색 · 페이지가 주소에">
        <ListQueryProvider>
          <List />
        </ListQueryProvider>
      </Section>
    </>
  )
}
