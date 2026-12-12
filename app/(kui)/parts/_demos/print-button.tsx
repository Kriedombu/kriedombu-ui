"use client"

import { useState } from "react"
import {
  Breadcrumb,
  Columns,
  DataTable,
  Footer,
  Pagination,
  PrevNext,
  PrintButton,
  RowMenu,
  StickyHeader,
  TextLink,
  type Column,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

type Line = { id: string }
const LINES: Line[] = [{ id: "line-1" }]
// 인쇄에서 넘침이 풀리는지 — 화면에서는 가로로 넘치는 표(열 24 + 끝에 고정한 합계 + 행 메뉴)
const COLUMNS: Column<Line>[] = [
  ...Array.from({ length: 24 }, (_, i): Column<Line> => ({
    id: `c${i + 1}`,
    label: `열 ${i + 1}`,
    isRowHeader: i === 0,
    isNowrap: true,
    cell: () => `값 ${i + 1}`,
  })),
  { id: "sum", label: "합계", pin: "end", isNowrap: true, cell: () => "합계" },
]

export default function PrintButtonDemo() {
  const [wrapped, setWrapped] = useState(0)
  return (
    <>
      <Section id="basic" title="인쇄">
        <div className="demo-row">
          <PrintButton data-testid="print" />
          <PrintButton
            label="견적서 인쇄"
            data-testid="wrapped"
            onPress={() => setWrapped((n) => n + 1)}
          />
          <TestOut data-testid="wrapped-count">{wrapped}</TestOut>
        </div>
      </Section>
      <Section id="rules" title="인쇄에서 빠지고 풀리는 것">
        <StickyHeader data-testid="p-header">헤더</StickyHeader>
        <Breadcrumb
          data-testid="p-crumb"
          items={[
            { label: "견적", href: "/parts/print-button" },
            { label: "견적서" },
          ]}
        />
        <div data-print-hide="" data-testid="p-hide">
          화면에서만
        </div>
        <p data-testid="p-body">
          품목{" "}
          <TextLink href="#item" data-testid="p-link">
            이중골 택배 박스
          </TextLink>
        </p>
        {/* 부모 480 · 가로 스크롤 — 화면에서는 넘침 · 바램 · 고정 열 그림자가 있다 */}
        <div style={{ maxWidth: 480 }}>
          <DataTable
            data-testid="p-table"
            narrow="scroll"
            label="품목 표"
            columns={COLUMNS}
            rows={LINES}
            rowName={(r) => r.id}
            rowMenu={(r) => (
              <RowMenu
                data-testid="p-menu"
                label={r.id}
                items={[{ id: "copy", label: "복제" }]}
              />
            )}
          />
        </div>
        <Pagination
          data-testid="p-pages"
          page={1}
          size={10}
          total={50}
          hrefFor={(p) => `/parts/print-button?page=${p}`}
        />
        <Columns data-testid="p-columns">
          <div>왼쪽 패널</div>
          <div>오른쪽 패널</div>
        </Columns>
        <PrevNext data-testid="p-prev-next" total={12} defaultValue={3} />
        <Footer data-testid="p-footer">푸터</Footer>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <div>
            <PrintButton label={KO60} />
          </div>
          <div>
            <PrintButton label={EN60} />
          </div>
        </div>
      </Section>
    </>
  )
}
