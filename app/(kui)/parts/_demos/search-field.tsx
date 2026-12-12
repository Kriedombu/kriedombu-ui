"use client"

import { useState } from "react"
import { Button, SearchField } from "kriedombu-ui"
import { useInstantSearch } from "kriedombu-ui/app"

import { COLS, ST } from "./_cols"
import { EN60, Section } from "./_section"
import { TestOut } from "./_test-out"

const GOODS = [
  "제주 감귤",
  "감귤 주스",
  "이중골 택배 박스",
  "박스 테이프",
  "불투명 폴리 봉투",
]

function Log({
  id,
  label,
  ...p
}: { id: string; label: string } & Partial<
  React.ComponentProps<typeof SearchField>
>) {
  const [log, setLog] = useState<string[]>([])
  return (
    <div className="demo-col">
      <SearchField
        data-testid={id}
        label={label}
        placeholder="주문 번호 · 거래처 · 상품"
        {...p}
        onSearch={(q) => setLog((l) => [...l, `「${q}」`])}
      />
      <TestOut data-testid={`${id}-log`}>{log.join("")}</TestOut>
    </div>
  )
}

const KINDS = [
  { id: "all", label: "전체" },
  { id: "name", label: "상품명" },
  { id: "code", label: "상품 코드" },
]

/** 종류가 있는 inside — 알림은 「글/종류」, 종류 바꿈은 [종류] */
function Kinds({
  id,
  label,
  ...p
}: { id: string; label: string } & Partial<
  React.ComponentProps<typeof SearchField>
>) {
  const [log, setLog] = useState<string[]>([])
  const [kinds, setKinds] = useState<string[]>([])
  return (
    <div className="demo-col">
      <SearchField
        data-testid={id}
        label={label}
        layout="inside"
        fields={KINDS}
        placeholder="상품명 · 상품 코드"
        {...p}
        onFieldChange={(f) => setKinds((l) => [...l, `[${f}]`])}
        onSearch={(q, f) => setLog((l) => [...l, `「${q}/${f}」`])}
      />
      <TestOut data-testid={`${id}-log`}>{log.join("")}</TestOut>
      <TestOut data-testid={`${id}-kinds`}>{kinds.join("")}</TestOut>
    </div>
  )
}

function List() {
  const { rows, total, onInput } = useInstantSearch({
    rows: GOODS,
    total: GOODS.length,
    size: 20,
    currentQ: undefined,
    localMatch: (row, q) => row.includes(q),
    onServer: () => {},
  })
  return (
    <div className="demo-col">
      <SearchField
        data-testid="list"
        label="상품 검색"
        onSearch={onInput}
        resultText={total ? `${total}개` : "일치하는 상품이 없습니다"}
      />
      <ul data-testid="rows" style={{ margin: 0 }}>
        {rows.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  )
}

export default function SearchFieldDemo() {
  const [outer, setOuter] = useState("박스")
  const [esc, setEsc] = useState(0)
  const [open, setOpen] = useState(true)
  return (
    <>
      <Section id="basic" title="두 배치">
        <div style={COLS}>
          <Log id="leading" label="주문 검색" />
          <Log id="inside" label="거래처 검색" layout="inside" />
          <Log id="manual" label="버튼으로만 검색" isInstant={false} />
        </div>
      </Section>
      <Section id="sample" title="시안 짝(스크린샷 비교 — 시안 19와 같은 너비)">
        <div style={ST}>
          <Log id="v-leading" label="검색" />
        </div>
      </Section>
      <Section id="kinds" title="검색 종류(inside)">
        <div style={COLS}>
          <Kinds id="kind" label="상품 검색 종류" />
          <Kinds
            id="kind-manual"
            label="버튼으로만 종류 검색"
            isInstant={false}
          />
          <Kinds id="kind-set" label="걸린 검색어 종류" value="감귤" />
          <Kinds
            id="kind-disabled"
            label="비활성 종류 검색"
            isDisabled
            value="감귤"
          />
          <Kinds id="kind-long" label="긴 글 종류 검색" value={EN60} />
        </div>
      </Section>
      <Section id="list" title="적는 대로(useInstantSearch) · 결과 글">
        <List />
      </Section>
      <Section id="outer" title="밖에서 검색어가 바뀜">
        <div className="demo-col">
          <Log id="outer" label="밖 값 검색" value={outer} />
          <div className="demo-row">
            <Button
              variant="outline"
              data-testid="set-outer"
              onPress={() => setOuter("봉투")}
            >
              봉투로
            </Button>
          </div>
        </div>
      </Section>
      <Section id="esc" title="다이얼로그 안의 Esc">
        {open && (
          <div
            data-testid="panel"
            onKeyDown={(e) => {
              if (e.key !== "Escape") return
              setEsc((n) => n + 1)
              setOpen(false)
            }}
          >
            <Log id="esc" label="다이얼로그 안 검색" />
          </div>
        )}
        <TestOut data-testid="esc-count">{esc}</TestOut>
      </Section>
      <Section id="get" title="자바스크립트 없이 GET">
        <SearchField
          data-testid="get"
          label="목록 검색"
          name="q"
          action="/parts/button"
          keep={{ sort: "new", empty: undefined }}
        />
        <SearchField
          data-testid="get-kind"
          label="종류 목록 검색"
          layout="inside"
          fields={KINDS}
          field="code"
          action="/parts/button"
          keep={{ sort: "new", field: "all" }}
        />
      </Section>
      <Section id="states" title="상태 · 긴 글">
        <div style={COLS}>
          <Log id="disabled" label="비활성 검색" isDisabled value="감귤" />
          <Log
            id="disabled-in"
            label="비활성 안쪽 검색"
            layout="inside"
            isDisabled
            value="감귤"
          />
          <Log id="long" label="긴 글 검색" value={EN60} />
          <Log
            id="long-in"
            label="긴 글 안쪽 검색"
            layout="inside"
            value={EN60}
          />
          <SearchField
            data-testid="hidden"
            label="결과 글을 숨긴 검색"
            resultText="3개"
            showResult={false}
          />
        </div>
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <Log id="early" label="하이드레이션 전 검색" />
      </Section>
    </>
  )
}
