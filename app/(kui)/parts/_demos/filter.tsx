"use client"

// 36 Filter — 필터 바(FilterBar) · 필터 버튼(FilterPick) · 왼쪽 필터 패널(FilterPanel) · 필터 드로어(FilterDrawer)
// 주소에 묶은 것은 101 useListQuery(필터 · 정렬 replace · scroll: false — 05 70-7)
import { useRef, useState } from "react"
import {
  Checkbox,
  FilterBar,
  FilterChips,
  FilterDrawer,
  FilterPanel,
  FilterPick,
  Scope,
  SearchField,
  SortMenu,
} from "kriedombu-ui"
import { useListQuery } from "kriedombu-ui/app/next"

import { EN60, KO60, Section } from "./_section"
import { ORDERS, STATES } from "./_orders"
import { TestOut } from "./_test-out"

const PATH = "/parts/filter"
const PM = ["무통장 입금", "카드", "가상계좌"] as const
const SORTS = [
  { value: "-day", label: "최근 주문순" },
  { value: "-amt", label: "금액 높은순" },
]
const opts = (xs: readonly string[]) => xs.map((x) => ({ value: x, label: x }))
const ALL = Array.from({ length: 24 }, (_, i) => ({
  ...ORDERS[i % ORDERS.length],
  id: `OR-${4000 + i}`,
  st: STATES[i % STATES.length],
  pm: PM[i % 3],
}))

/** 주소에 묶은 목록 — 검색 · 필터 버튼 둘 · 정렬 · 조건 행 · 목록 */
function Listing() {
  const nav = useListQuery({ sortDefault: "-day" })
  const sp = nav.params
  const q = sp.get("q") ?? ""
  const st = sp.get("st")
  const pm = sp.get("pm")
  const sort = sp.get("sort") ?? "-day"
  const hit = ALL.filter(
    (o) =>
      (!q || o.id.includes(q)) && (!st || o.st === st) && (!pm || o.pm === pm)
  )
  const conds = [
    q && { key: "q", label: `검색: ${q}` },
    st && { key: "st", label: `상태: ${st}` },
    pm && { key: "pm", label: `수단: ${pm}` },
  ].filter(Boolean) as { key: string; label: string }[]
  return (
    <section className="demo-col" aria-label="주문 목록 패널">
      <FilterBar
        data-testid="bar"
        label="주문 필터"
        sort={
          <SortMenu
            data-testid="bar-sort"
            options={SORTS}
            value={sort}
            onChange={(v) => nav.set({ sort: v })}
          />
        }
      >
        <SearchField
          data-testid="bar-search"
          label="주문 검색"
          placeholder="주문번호"
          value={q}
          onSearch={(v) => nav.set({ q: v || null })}
          name="q"
          action={PATH}
        />
        <FilterPick
          data-testid="bar-st"
          label="상태"
          options={opts(STATES)}
          value={st}
          onChange={(v) => nav.set({ st: v })}
        />
        <FilterPick
          data-testid="bar-pm"
          label="수단"
          options={opts(PM)}
          value={pm}
          onChange={(v) => nav.set({ pm: v })}
        />
      </FilterBar>
      <FilterChips
        data-testid="bar-chips"
        items={conds}
        getRemoveHref={(k) => nav.hrefWith({ [k]: null })}
        clearHref={nav.hrefWith({ q: null, st: null, pm: null })}
        total={hit.length}
        allTotal={ALL.length}
      />
      <ul data-testid="bar-list" className="demo-col">
        {hit.slice(0, 6).map((o) => (
          <li key={o.id}>
            {o.id} · {o.st} · {o.pm}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** 값을 바꾼 기록 — 테스트가 onChange 횟수와 값을 본다 */
function Logged({
  id,
  defaultValue = null,
  ...props
}: Omit<React.ComponentProps<typeof FilterPick>, "onChange"> & {
  id: string
}) {
  const [log, setLog] = useState<string[]>([])
  return (
    <div className="demo-row">
      <FilterPick
        {...props}
        data-testid={id}
        defaultValue={defaultValue}
        onChange={(v) => setLog((l) => [...l, v ?? "null"])}
      />
      <TestOut data-testid={`${id}-log`}>{log.join(",")}</TestOut>
    </div>
  )
}

/** 드로어 — 안의 조건은 즉시 적용, 결과 수는 늦게 옴(불러오는 동안 앞 글) */
const CONDS = [
  { key: "stock", label: "재고 있음만", cut: 4 },
  { key: "bundle", label: "묶음 할인", cut: 8 },
  { key: "sold", label: "품절 상품 포함 안 함", cut: 12 },
] as const
function StateDrawer({
  id,
  placement,
  hasReset = true,
}: {
  id: string
  placement?: "right" | "left" | "bottom" | "auto"
  hasReset?: boolean
}) {
  const [on, setOn] = useState<string[]>([])
  const [total, setTotal] = useState(24)
  const [loading, setLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const apply = (next: string[]) => {
    setOn(next)
    setLoading(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setTotal(
        24 -
          CONDS.filter((c) => next.includes(c.key)).reduce(
            (s, c) => s + c.cut,
            0
          )
      )
      setLoading(false)
    }, 600)
  }
  return (
    <div className="demo-row">
      <FilterDrawer
        data-testid={id}
        placement={placement}
        count={on.length}
        isLoading={loading}
        // 0건이면 「0개 보기」가 아니라 앱의 글(기본 「결과 보기」 — 05 10-27)
        resultLabel={total ? `${total}개 보기` : undefined}
        onReset={hasReset ? () => apply([]) : undefined}
        onUndo={hasReset ? () => apply(CONDS.map((c) => c.key)) : undefined}
      >
        <div className="demo-col">
          {CONDS.map((c) => (
            <Checkbox
              key={c.key}
              isSelected={on.includes(c.key)}
              onChange={(v) =>
                apply(v ? [...on, c.key] : on.filter((k) => k !== c.key))
              }
            >
              {c.label}
            </Checkbox>
          ))}
        </div>
      </FilterDrawer>
      <TestOut data-testid={`${id}-on`}>{on.join(",")}</TestOut>
      <TestOut data-testid={`${id}-total`}>{total}</TestOut>
    </div>
  )
}

const CATS = [
  { key: "box", label: "박스", count: 128 },
  { key: "wrap", label: "완충재", count: 1204 },
  { key: "bag", label: "봉투", count: 0 },
  { key: "long", label: KO60, count: 3 },
]
const TAGS = [
  { key: "eco", label: "친환경" },
  { key: "fast", label: "당일 출고" },
]

/** 주소에 묶은 왼쪽 패널 — 분류(하나) · 표시(여럿, 켜고 끄는 링크) · 재고(켜고 끄기) · 상태(체크박스) */
function Panel({ testId }: { testId: string }) {
  const nav = useListQuery()
  const sp = nav.params
  const cat = sp.get("cat")
  const tags = (sp.get("tags") ?? "").split(".").filter(Boolean)
  const stock = sp.get("stock") === "1"
  const [picked, setPicked] = useState<string[]>(["wait"])
  const tagHref = (k: string) => {
    const next = tags.includes(k) ? tags.filter((x) => x !== k) : [...tags, k]
    return nav.hrefWith({ tags: next.length ? next.join(".") : null })
  }
  return (
    <div className="demo-col">
      <FilterPanel
        data-testid={testId}
        headingLevel={3}
        groups={[
          {
            title: "분류",
            items: [
              {
                label: "전체",
                href: nav.hrefWith({ cat: null }),
                isCurrent: !cat,
              },
              // 0개 분류는 앱이 뺀다(대런 웹 — 사용자 결정)
              ...CATS.filter((c) => c.count > 0).map((c) => ({
                key: c.key,
                label: c.label,
                count: c.count,
                href: nav.hrefWith({ cat: c.key }),
                isCurrent: cat === c.key,
              })),
            ],
          },
          {
            title: "표시",
            kind: "check",
            items: TAGS.map((t) => ({
              key: t.key,
              label: t.label,
              href: tagHref(t.key),
              isCurrent: tags.includes(t.key),
            })),
            toggle: {
              label: "재고 있음만",
              href: nav.hrefWith({ stock: stock ? null : "1" }),
              isCurrent: stock,
            },
          },
          {
            title: "주문 상태",
            kind: "check",
            items: [
              { key: "wait", label: "승인 대기", count: 5 },
              { key: "ship", label: "배송 중", count: 12 },
            ].map((x) => ({ ...x, isCurrent: picked.includes(x.key) })),
            onChange: setPicked,
          },
          { title: "빈 그룹", items: [] },
        ]}
      />
      <TestOut data-testid={`${testId}-state`}>{picked.join(",")}</TestOut>
    </div>
  )
}

/** 링크 방식 드로어 — 왼쪽 패널을 드로어 안에(좁은 너비의 웹) · 초기화는 주소 */
function LinkDrawer() {
  const nav = useListQuery()
  const sp = nav.params
  const n =
    (sp.get("cat") ? 1 : 0) +
    (sp.get("tags") ?? "").split(".").filter(Boolean).length +
    (sp.get("stock") === "1" ? 1 : 0)
  return (
    <FilterDrawer
      data-testid="dr-link"
      count={n}
      resetHref={nav.hrefWith({ cat: null, tags: null, stock: null })}
    >
      <Panel testId="dr-link-panel" />
    </FilterDrawer>
  )
}

export default function FilterDemo() {
  return (
    <>
      <Section id="bar" title="필터 바 — 검색 · 필터 버튼 · 정렬(주소)">
        <Listing />
      </Section>
      <Section
        id="pick"
        title="필터 버튼 — 값 없음 · 값 있음 · 해제 없음 · 비활성 · 보기"
      >
        <div className="demo-col">
          <Logged id="p-none" label="상태" options={opts(STATES)} />
          <Logged
            id="p-set"
            label="상태"
            options={opts(STATES)}
            defaultValue="배송 중"
          />
          <Logged
            id="p-fixed"
            label="기간"
            clearable={false}
            options={[
              { value: "7", label: "최근 7일" },
              { value: "30", label: "최근 30일" },
            ]}
            defaultValue="7"
          />
          <Logged
            id="p-opt"
            label="수단"
            options={[
              { value: "bank", label: "무통장 입금" },
              { value: "card", label: "카드", isDisabled: true },
              { value: "virtual", label: "가상계좌" },
            ]}
          />
          <Logged
            id="p-many"
            label="거래처"
            options={Array.from({ length: 40 }, (_, i) => ({
              value: `c${i + 1}`,
              label: `거래처 ${i + 1}`,
            }))}
          />
          <Logged id="p-empty" label="담당자" options={[]} />
          <Logged id="p-dis" label="상태" options={opts(STATES)} isDisabled />
          <Logged
            id="p-clear"
            label="상태"
            options={opts(STATES)}
            defaultValue="취소"
            clearLabel="상태 조건 해제"
          />
        </div>
      </Section>
      <Section id="long" title="긴 글 — 한글 60자 · 영문 60자 값">
        <div className="demo-row" data-testid="long-row">
          <Logged
            id="p-ko"
            label="거래처"
            options={opts([KO60, EN60])}
            defaultValue={KO60}
          />
          <Logged
            id="p-en"
            label="Customer"
            options={opts([KO60, EN60])}
            defaultValue={EN60}
          />
        </div>
      </Section>
      <Section id="chip" title="칩 행 옆 — 필터 · 정렬 32">
        <div className="demo-row" data-height="chip" data-testid="chip-row">
          <FilterChips
            items={[{ key: "st", label: "상태: 배송 중" }]}
            onRemove={() => {}}
          />
          <FilterPick
            data-testid="chip-pick"
            label="상태"
            options={opts(STATES)}
            defaultValue="배송 중"
          />
          <SortMenu
            data-testid="chip-sort"
            defaultValue="-day"
            options={SORTS}
          />
        </div>
      </Section>
      <Section
        id="panel"
        title="왼쪽 필터 패널 — 링크 항목 · 체크 항목 · 켜고 끄기"
      >
        <div style={{ maxWidth: 240 }}>
          <Panel testId="panel" />
        </div>
      </Section>
      <Section
        id="drawer"
        title="필터 드로어 — 오른쪽 · 왼쪽 · 아래 · 화면 너비(auto — 768 아래 bottom sheet · 위 오른쪽) · 링크 방식"
      >
        <div className="demo-col">
          <StateDrawer id="dr" />
          <StateDrawer id="dr-left" placement="left" hasReset={false} />
          <StateDrawer id="dr-bottom" placement="bottom" />
          <StateDrawer id="dr-auto" placement="auto" />
          <LinkDrawer />
          <Scope density="roomy">
            <StateDrawer id="dr-roomy" />
          </Scope>
        </div>
      </Section>
      <div style={{ height: 1200 }} data-testid="spacer" />
    </>
  )
}
