"use client"

import { useSearchParams } from "next/navigation"
import { DataTable, Pagination, type Column } from "kriedombu-ui"

import { Section } from "./_section"
import { MANY, won, type Order } from "./_orders"
import { TestOut } from "./_test-out"

const PATH = "/parts/pagination"
const TOTAL = 315
const ROWS: Order[] = Array.from({ length: TOTAL }, (_, i) => ({
  ...MANY[i % MANY.length],
  id: `OR-${String(i + 1).padStart(4, "0")}`,
}))
const COLUMNS: Column<Order>[] = [
  { id: "id", label: "주문번호", isNowrap: true, cell: (o) => o.id },
  { id: "co", label: "거래처", cell: (o) => o.co },
  { id: "amt", label: "금액", isNumeric: true, cell: (o) => won(o.amt) },
]
const num = (v: string | null, d: number) => {
  const n = Number(v ?? d)
  return Number.isFinite(n) ? n : NaN
}

function Live() {
  const sp = useSearchParams()
  const page = num(sp.get("page"), 1)
  const size = num(sp.get("size"), 10) || 10
  const query = Object.fromEntries(sp)
  const at = Number.isInteger(page) && page > 0 ? page : 1
  const rows = ROWS.slice((at - 1) * size, at * size)
  return (
    <>
      <DataTable
        data-testid="list"
        label="주문 목록"
        columns={COLUMNS}
        rows={rows}
        minWidth={320}
      />
      <Pagination
        data-testid="live"
        page={page}
        size={size}
        total={TOTAL}
        path={PATH}
        query={query}
        pageSizes={[10, 25, 50]}
      />
      <TestOut data-testid="now">{`${at}/${size}`}</TestOut>
    </>
  )
}

function Second() {
  const sp = useSearchParams()
  const p = num(sp.get("p2"), 1)
  return (
    <Pagination
      data-testid="second"
      label="거래처 페이지 이동"
      unit="개"
      page={p}
      size={10}
      total={70}
      hrefFor={(n) => {
        const q = new URLSearchParams(sp)
        if (n > 1) q.set("p2", String(n))
        else q.delete("p2")
        const s = q.toString()
        return s ? `${PATH}?${s}` : PATH
      }}
    />
  )
}

const fixed = (n: number) => `${PATH}?fixed=${n}`

export default function PaginationDemo() {
  return (
    <>
      <Section id="live" title="주소로 이동 — 315건 · 줄 수 선택">
        <Live />
      </Section>
      <div style={{ height: 1200 }} data-testid="spacer" />
      <Section
        id="second"
        title="한 화면에 둘 — 이름이 다르고 다른 조건이 남음"
      >
        <Second />
      </Section>
      <Section id="cases" title="0건 · 1줄 · 한 페이지 · 11건 · 일곱 페이지">
        <div className="demo-col">
          <div data-testid="zero">
            <Pagination page={1} size={10} total={0} hrefFor={fixed} />
          </div>
          <div data-testid="one-row">
            <Pagination page={1} size={10} total={1} hrefFor={fixed} />
          </div>
          <div data-testid="ten">
            <Pagination page={1} size={10} total={10} hrefFor={fixed} />
          </div>
          <Pagination
            data-testid="eleven"
            label="11건"
            page={1}
            size={10}
            total={11}
            hrefFor={fixed}
          />
          <Pagination
            data-testid="seven-4"
            label="일곱 페이지 4"
            page={4}
            size={10}
            total={70}
            hrefFor={fixed}
          />
          <Pagination
            data-testid="seven-5"
            label="일곱 페이지 5"
            page={5}
            size={10}
            total={70}
            hrefFor={fixed}
          />
          <Pagination
            data-testid="sizes-one"
            label="한 페이지 + 줄 수"
            page={1}
            size={50}
            total={23}
            pageSizes={[10, 25, 50]}
            hrefFor={fixed}
            onSizeChange={() => {}}
          />
        </div>
      </Section>
      <Section id="missing" title="없는 페이지 · 0 · 음수 · 글자">
        <div className="demo-col">
          <Pagination
            data-testid="missing"
            label="없는 페이지"
            page={999}
            size={10}
            total={315}
            hrefFor={fixed}
          />
          <Pagination
            data-testid="missing-one"
            label="한 페이지뿐인 없는 페이지"
            page={5}
            size={10}
            total={8}
            hrefFor={fixed}
          />
          <Pagination
            data-testid="zero-page"
            label="0페이지"
            page={0}
            size={10}
            total={315}
            hrefFor={fixed}
          />
          <Pagination
            data-testid="neg-page"
            label="음수 페이지"
            page={-3}
            size={10}
            total={315}
            hrefFor={fixed}
          />
          <Pagination
            data-testid="nan-page"
            label="글자 페이지"
            page={NaN}
            size={10}
            total={315}
            hrefFor={fixed}
          />
        </div>
      </Section>
      <Section
        id="sample"
        title="시안 41r과 같은 값 — 60개 · 6행씩 · 3페이지(넓은 너비 · 360 · 없는 페이지 99)"
      >
        <div className="demo-col">
          <Pagination
            data-testid="sample-wide"
            label="넓은 너비 페이지 이동"
            unit="개"
            page={3}
            size={6}
            total={60}
            hrefFor={fixed}
          />
          <div style={{ maxWidth: 360, width: "100%" }}>
            <Pagination
              data-testid="sample-360"
              label="좁은 너비 페이지 이동"
              unit="개"
              page={3}
              size={6}
              total={60}
              hrefFor={fixed}
            />
          </div>
          <Pagination
            data-testid="sample-missing"
            label="없는 페이지의 페이지 이동"
            unit="개"
            page={99}
            size={6}
            total={60}
            hrefFor={fixed}
          />
        </div>
      </Section>
      <Section id="narrow" title="좁은 너비 — 639 · 360 · 긴 수">
        <div className="demo-scroll" data-scroll-x="">
          {[640, 639, 360].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <Pagination
                data-testid={`w-${w}`}
                label={`너비 ${w}`}
                page={124}
                size={10}
                total={12345}
                hrefFor={fixed}
              />
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
