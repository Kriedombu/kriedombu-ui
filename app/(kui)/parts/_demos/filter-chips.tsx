"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button, FilterChips, SortMenu } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

type Cond = { key: string; label: string }
const START: Cond[] = [
  { key: "stock", label: "재고 있음" },
  { key: "box", label: "분류: 박스" },
  { key: "sale", label: "묶음 할인" },
]
const ALL = 312
const countOf = (n: number) => [ALL, 120, 31, 24][n] ?? 12

/** 상태 방식 — 검색 필드가 있는 목록 */
function StateList() {
  const [items, setItems] = useState(START)
  const [log, setLog] = useState<string[]>([])
  return (
    <section className="demo-col" aria-label="상품 목록">
      <div role="search" aria-label="상품 검색">
        <input
          aria-label="상품 이름"
          data-testid="search"
          className="w-full border px-2 py-1"
        />
      </div>
      <FilterChips
        data-testid="state"
        items={items}
        total={countOf(items.length)}
        allTotal={ALL}
        onRemove={(keys) => {
          setLog((l) => [...l, keys.join("+")])
          setItems((x) => x.filter((i) => !keys.includes(i.key)))
        }}
        onClear={() => setItems([])}
        onUndo={() => setItems(START)}
      />
      <p data-testid="list">목록</p>
      <div className="demo-row">
        <TestOut data-testid="state-log">{log.join(",")}</TestOut>
        <Button
          variant="outline"
          data-testid="add"
          onPress={() => setItems([START[0]])}
        >
          조건 하나 걸기
        </Button>
        <Button
          variant="outline"
          data-testid="reset"
          onPress={() => setItems(START)}
        >
          조건 셋 걸기
        </Button>
      </div>
    </section>
  )
}

/** 검색 필드가 없는 화면 · 앱의 응답이 늦음 */
function SlowList() {
  const [items, setItems] = useState(START.slice(0, 2))
  const [n, setN] = useState(0)
  return (
    <div className="demo-col">
      <FilterChips
        data-testid="slow"
        items={items}
        total={items.length ? 24 : ALL}
        onRemove={(keys) => {
          setN((c) => c + 1)
          setTimeout(
            () => setItems((x) => x.filter((i) => !keys.includes(i.key))),
            300
          )
        }}
      />
      <TestOut data-testid="slow-count">{n}</TestOut>
    </div>
  )
}

/** 링크 방식 — 조건이 주소에 있다 */
function LinkList() {
  const sp = useSearchParams()
  const set = sp.get("cond")
  const on = (set ?? "stock.box.sale").split(".").filter(Boolean)
  const items = START.filter((c) => on.includes(c.key))
  // 앱이 바꿀 수 있다 — 뒤로 가기로 앞 조건에 가는 패턴
  const push = sp.get("history") === "push"
  const href = (keys: string[]) =>
    `/parts/filter-chips?${push ? "history=push&" : ""}cond=${keys.join(".")}`
  return (
    <FilterChips
      data-testid="link"
      replace={push ? false : undefined}
      items={items}
      total={countOf(items.length)}
      allTotal={ALL}
      getRemoveHref={(key) => href(on.filter((k) => k !== key))}
      clearHref={href([])}
    />
  )
}

export default function FilterChipsDemo() {
  const [busy, setBusy] = useState(false)
  const [total, setTotal] = useState<number | undefined>(24)
  return (
    <>
      <Section id="state" title="상태 방식 — 검색 필드가 있는 목록">
        <StateList />
      </Section>
      <Section id="slow" title="검색 필드 없음 · 늦은 응답">
        <SlowList />
      </Section>
      <Section id="link" title="링크 방식">
        <LinkList />
      </Section>
      <Section id="loading" title="불러오는 중 · 결과 0건 · 단위">
        <div className="demo-col">
          <FilterChips
            data-testid="loading"
            items={START.slice(0, 1)}
            onRemove={() => {}}
            total={total}
            allTotal={ALL}
            isLoading={busy}
          />
          <div className="demo-row">
            <Button
              variant="outline"
              data-testid="load"
              onPress={() => {
                setBusy(true)
                setTotal(undefined)
                setTimeout(() => {
                  setTotal(1234)
                  setBusy(false)
                }, 2000)
              }}
            >
              다시 불러오기
            </Button>
          </div>
          <FilterChips
            data-testid="zero"
            items={START.slice(0, 1)}
            onRemove={() => {}}
            total={0}
            allTotal={ALL}
            unit="개"
          />
          <FilterChips
            data-testid="only"
            items={[]}
            total={7}
            onRemove={() => {}}
          />
          <FilterChips
            data-testid="nocount"
            items={START.slice(0, 1)}
            onRemove={() => {}}
            onClear={() => {}}
            clearLabel="조건 모두 해제"
          />
        </div>
      </Section>
      <Section id="long" title="긴 조건 · 열 개">
        <div data-testid="long-box">
          <FilterChips
            data-testid="long"
            items={[
              { key: "ko", label: KO60 + KO60 + KO60 },
              { key: "en", label: EN60 + EN60 + EN60 },
              ...Array.from({ length: 10 }, (_, i) => ({
                key: `k${i}`,
                label: `조건 ${i + 1}`,
              })),
            ]}
            onRemove={() => {}}
            onClear={() => {}}
            total={1}
            allTotal={ALL}
          />
        </div>
        <FilterChips
          data-testid="long-link"
          items={[{ key: "ko", label: KO60 + KO60 + KO60 }]}
          getRemoveHref={() => "/parts/filter-chips"}
          clearHref="/parts/filter-chips"
        />
      </Section>
      <Section id="sort" title="칩 행 옆의 정렬은 32">
        <div className="demo-row" data-height="chip">
          <FilterChips items={START.slice(0, 1)} onRemove={() => {}} />
          <SortMenu
            data-testid="sort"
            defaultValue="new"
            options={[
              { value: "new", label: "최신순" },
              { value: "low", label: "낮은 가격순" },
            ]}
          />
        </div>
      </Section>
    </>
  )
}
