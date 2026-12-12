"use client"

import { useState } from "react"
import { Tabs, TextLink } from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 내용 글은 앱의 본문 글(데모 페이지는 body의 --b) — 데모 앱 템플릿은 밀도 글 크기를 주지 않아 칸에서 준다 */
const BODY = {
  margin: 0,
  fontSize: "var(--kui-b)",
  lineHeight: "var(--kui-b-lh)",
}
const ITEMS = [
  {
    id: "info",
    label: "상품 정보",
    content: <p style={BODY}>재질과 규격입니다.</p>,
  },
  {
    id: "ship",
    label: "배송",
    content: (
      <p style={{ margin: 0 }}>
        평일 오후 2시 전 주문은 당일 출고합니다.{" "}
        <TextLink href="/parts/tabs?ship=1">배송 안내</TextLink>
      </p>
    ),
  },
  { id: "qna", label: "문의 12", content: "문의 12건이 있습니다." },
]
const TWELVE = Array.from({ length: 12 }, (_, i) => ({
  id: `t${i + 1}`,
  label: `${i + 1}월 주문`,
  content: `${i + 1}월 주문 목록입니다.`,
}))

export default function TabsDemo() {
  const [key, setKey] = useState<string>("ship")
  return (
    <>
      <Section id="box" title="상자(기본)">
        <Tabs data-testid="box" label="상품 정보" items={ITEMS} />
      </Section>
      <Section id="underline" title="밑줄">
        <Tabs
          data-testid="underline"
          variant="underline"
          label="상품 정보 밑줄"
          items={ITEMS}
        />
      </Section>
      <Section id="second" title="처음부터 둘째 탭">
        <Tabs
          data-testid="second"
          label="둘째부터"
          items={ITEMS}
          defaultSelectedKey="ship"
        />
        <Tabs
          data-testid="second-u"
          variant="underline"
          label="둘째부터 밑줄"
          items={ITEMS}
          defaultSelectedKey="ship"
        />
      </Section>
      <Section id="url" title="주소에 남기는 탭(앱이 replaceState)">
        <Tabs
          data-testid="url"
          label="주소 탭"
          items={ITEMS}
          selectedKey={key}
          onSelectionChange={(k) => {
            setKey(String(k))
            const u = new URL(location.href)
            u.searchParams.set("tab", String(k))
            history.replaceState(history.state, "", u)
          }}
        />
        <TestOut data-testid="url-key">{key}</TestOut>
      </Section>
      <Section id="disabled" title="막힌 탭">
        <Tabs
          data-testid="disabled"
          label="막힌 탭"
          items={[ITEMS[0], { ...ITEMS[1], isDisabled: true }, ITEMS[2]]}
        />
        <Tabs
          data-testid="first-off"
          label="첫 탭이 막힘"
          items={[{ ...ITEMS[0], isDisabled: true }, ITEMS[1], ITEMS[2]]}
        />
        <Tabs
          data-testid="missing"
          label="없는 키"
          items={ITEMS}
          selectedKey="nope"
        />
        <Tabs
          data-testid="all-off"
          label="모두 막힘"
          items={ITEMS.map((t) => ({ ...t, isDisabled: true }))}
        />
        <div data-testid="empty-box">
          <Tabs label="빈 탭" items={[]} />
        </div>
      </Section>
      <Section id="many" title="탭 열둘 · 긴 이름">
        <div
          className="demo-box"
          data-testid="many-box"
          style={{ maxWidth: 360 }}
        >
          <Tabs data-testid="many" label="월별 주문" items={TWELVE} />
        </div>
        <Tabs
          label="긴 이름"
          items={[
            { id: "a", label: KO60, content: "긴 이름 탭" },
            { id: "b", label: "짧은 탭", content: "짧은 탭" },
          ]}
        />
      </Section>
    </>
  )
}
