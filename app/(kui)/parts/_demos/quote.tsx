"use client"

import { useState } from "react"
import { Quote } from "kriedombu-ui"

import { EN60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function QuoteDemo() {
  const [opened, setOpened] = useState(0)
  return (
    <>
      <Section id="link" title="원문 위치로 가는 링크">
        <Quote
          data-testid="link"
          source={{ label: "3페이지 원문 보기", href: "#page-3" }}
        >
          전시 기간은 설치와 철수를 포함해 열흘입니다.
        </Quote>
        <Quote
          data-testid="press"
          source={{
            label: "견적서 2페이지 원문 보기",
            onPress: () => setOpened((n) => n + 1),
          }}
        >
          수량은 1,100개로 합니다.
        </Quote>
        <TestOut data-testid="opened">{opened}</TestOut>
        <Quote data-testid="plain" source={{ label: "회의록 11월 24일" }}>
          납품은 다음 달 첫 주입니다.
        </Quote>
      </Section>
      <Section id="gone" title="원문이 사라진 때">
        <Quote
          data-testid="gone"
          isGone
          source={{ label: "3페이지 원문 보기", href: "#page-3" }}
        >
          전시 기간은 설치와 철수를 포함해 열흘입니다.
        </Quote>
        <Quote
          data-testid="gone-own"
          isGone
          goneText="계약서가 새 버전으로 바뀌어 원문이 없습니다."
        >
          계약 기간은 1년입니다.
        </Quote>
      </Section>
      <Section id="long" title="긴 글">
        <Quote data-testid="long" source={{ label: EN60, href: "#page-3" }}>
          {EN60}
        </Quote>
      </Section>
      <section
        id="page-3"
        tabIndex={-1}
        data-testid="page-3"
        aria-label="원문 3페이지"
      >
        <p>원문 3페이지 — 전시 기간은 설치와 철수를 포함해 열흘입니다.</p>
      </section>
    </>
  )
}
