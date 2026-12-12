"use client"

import { useState } from "react"
import { Button, Truncate, Wrap } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const NAME =
  "온누리 농산물 영농조합법인 경기남부지점 온라인 구매 담당자 전용 대형 묶음 상품"

export default function TruncateDemo() {
  const [wide, setWide] = useState(false)
  return (
    <>
      <Section id="one" title="한 줄 — 표 셀 12rem">
        <div className="demo-col">
          <span>
            <Truncate data-testid="cut" maxWidth="12rem">
              {NAME}
            </Truncate>
          </span>
          <span>
            <Truncate data-testid="short" maxWidth="12rem">
              한빛식품
            </Truncate>
          </span>
          <span>
            <Truncate data-testid="ko60" maxWidth="12rem">
              {KO60}
            </Truncate>
          </span>
          <span>
            <Truncate data-testid="en60" maxWidth="12rem">
              {EN60}
            </Truncate>
          </span>
        </div>
      </Section>
      <Section id="lines" title="두 줄">
        <div style={{ width: 220 }}>
          <Truncate data-testid="two" lines={2}>
            {`${NAME} ${NAME} ${NAME}`}
          </Truncate>
        </div>
      </Section>
      <Section id="title" title="툴팁 글">
        <div className="demo-col">
          <span>
            <Truncate data-testid="no-tip" maxWidth="10rem" title={null}>
              {NAME}
            </Truncate>
          </span>
          <span>
            <Truncate data-testid="own-tip" maxWidth="10rem" title="전체 이름">
              {NAME}
            </Truncate>
          </span>
        </div>
      </Section>
      <Section id="in-link" title="링크 안(감싼 것이 포커스)">
        <a
          href="#in-link"
          data-testid="in-link"
          style={{ maxWidth: "10rem", display: "inline-block", minHeight: 24 }}
        >
          <Truncate isFocusable={false}>{NAME}</Truncate>
        </a>
      </Section>
      <Section id="resize" title="영역 너비를 바꿈">
        <div
          data-testid="box"
          style={{ width: wide ? "min(900px, 100%)" : 160 }}
        >
          <Truncate data-testid="follow">{NAME}</Truncate>
        </div>
        <div>
          <Button
            variant="outline"
            data-testid="widen"
            onPress={() => setWide((v) => !v)}
          >
            너비 변경
          </Button>
        </div>
      </Section>
      <Section id="wrap" title="Wrap — 부모 200">
        <div data-testid="wrap-box" style={{ width: 200 }}>
          <Wrap data-testid="wrap-en">{EN60}</Wrap>
        </div>
        <div style={{ width: 200 }}>
          <Wrap data-testid="wrap-ko">{NAME}</Wrap>
        </div>
      </Section>
    </>
  )
}
