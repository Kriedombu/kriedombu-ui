"use client"

import { useState } from "react"
import {
  DetailList,
  Disclosure,
  DisclosureGroup,
  DisclosureItem,
  LatestFold,
  TextLink,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const NOTICES = [
  { title: "12월 배송 일정 안내", href: "#n-1", date: "2026.11.25" },
  {
    title: "연말 단가표 공지",
    href: "#n-2",
    date: "2026.11.20",
    mark: (
      <span
        style={{
          fontSize: "var(--kui-x)",
          fontWeight: 500,
          color: "var(--danger-soft-foreground)",
        }}
      >
        중요
      </span>
    ),
  },
  { title: "고객센터 운영 시간 변경", href: "#n-3", date: "2026.11.10" },
  { title: KO60, href: "#n-4", date: "2026.11.01" },
]

const FAQ = [
  [
    "배송",
    "배송은 얼마나 걸립니까?",
    "평일 오후 2시 전 주문은 당일 출고합니다.",
  ],
  [
    "결제",
    "세금계산서는 언제 발행됩니까?",
    "월말 청구는 매달 마지막 날에, 무통장 입금은 입금을 확인한 날에 발행합니다.",
  ],
  ["견적", "견적은 어디서 봅니까?", "내 거래의 견적에서 볼 수 있습니다."],
]
/** 스크린샷 비교 짝(데모 51r 자주 묻는 질문 넷)과 같은 글 */
const SAMPLE_FAQ = [
  FAQ[0],
  [
    "배송",
    "받는 곳을 여러 군데로 나눌 수 있습니까?",
    "주문서에서 받는 곳을 하나씩 입력합니다. 받는 곳마다 주문을 나누어 주십시오.",
  ],
  FAQ[1],
  FAQ[2],
]

export default function DisclosureDemo() {
  const [calls, setCalls] = useState(0)
  const [cardKeys, setCardKeys] = useState<string[]>([])
  return (
    <>
      <Section id="line" title="상세 아래 내용(line) — 하나만 펼침">
        <DisclosureGroup data-testid="line" aria-label="상품 상세">
          <DisclosureItem id="spec" title="상품 정보" data-testid="line-spec">
            <p style={{ margin: 0 }}>220×190×90mm · 1묶음 20개</p>
            <a href="#in-panel" data-testid="in-panel-link">
              규격표 보기
            </a>
          </DisclosureItem>
          <DisclosureItem id="ship" title="배송 안내" meta="배송">
            <p style={{ margin: 0 }}>
              평일 오후 2시 전 주문은 당일 출고합니다.
            </p>
          </DisclosureItem>
          <DisclosureItem id="off" title="반품 안내(준비 중)" isDisabled>
            <p style={{ margin: 0 }}>준비 중입니다.</p>
          </DisclosureItem>
          <DisclosureItem id="long" title={KO60}>
            <p style={{ margin: 0 }}>{EN60}</p>
          </DisclosureItem>
        </DisclosureGroup>
      </Section>
      <Section id="multi" title="여럿 펼침 · 제어됨">
        <DisclosureGroup data-testid="multi" allowsMultipleExpanded>
          <DisclosureItem id="a" title="첫째">
            첫째 내용
          </DisclosureItem>
          <DisclosureItem id="b" title="둘째">
            둘째 내용
          </DisclosureItem>
        </DisclosureGroup>
        <DisclosureGroup
          data-testid="fixed"
          expandedKeys={["a"]}
          onExpandedChange={() => setCalls((n) => n + 1)}
        >
          <DisclosureItem id="a" title="고정 첫째">
            고정 첫째 내용
          </DisclosureItem>
          <DisclosureItem id="b" title="고정 둘째">
            고정 둘째 내용
          </DisclosureItem>
        </DisclosureGroup>
        <TestOut data-testid="calls">{calls}</TestOut>
      </Section>
      <Section id="card" title="자주 묻는 질문(card) — 자바스크립트 없이 열림">
        <DisclosureGroup
          variant="card"
          data-testid="faq"
          aria-label="자주 묻는 질문"
          expandedKeys={cardKeys}
          onExpandedChange={(k) => setCardKeys([...k])}
        >
          {FAQ.map(([m, q, a], i) => (
            <DisclosureItem key={q} id={`q${i}`} meta={m} title={q}>
              {a}
            </DisclosureItem>
          ))}
          <DisclosureItem
            id="q-off"
            meta="기타"
            title="준비 중인 질문"
            isDisabled
          >
            준비 중입니다.
          </DisclosureItem>
        </DisclosureGroup>
        <TestOut data-testid="card-keys">{cardKeys.join(",")}</TestOut>
      </Section>
      <Section id="card-sample" title="시안 51r과 같은 질문 넷">
        <DisclosureGroup
          variant="card"
          data-testid="faq-s"
          aria-label="자주 묻는 질문(데모와 같은 넷)"
        >
          {SAMPLE_FAQ.map(([m, q, a], i) => (
            <DisclosureItem key={q} id={`s${i}`} meta={m} title={q}>
              {a}
            </DisclosureItem>
          ))}
        </DisclosureGroup>
      </Section>
      <Section
        id="divided"
        title="줄만(divided) — 그룹 사이 선(W2 판정 2-2) · 펼침 모션은 모든 variant 150ms(W2 D2 51)"
      >
        <DisclosureGroup
          variant="divided"
          data-testid="divided"
          aria-label="상품 정보 그룹"
          defaultExpandedKeys={["info"]}
        >
          <DisclosureItem id="info" title="상품 정보">
            <DetailList
              data-testid="divided-detail"
              items={[
                { label: "상품 코드", value: "P-0001" },
                { label: "규격", value: "220×190×90mm" },
              ]}
            />
          </DisclosureItem>
          <DisclosureItem id="ship" title="배송과 반품">
            <p style={{ margin: 0 }} data-testid="divided-ship">
              평일 오후 2시 전 주문은 당일 출고합니다.
            </p>
          </DisclosureItem>
          <DisclosureItem id="ask" title="문의">
            <TextLink href="#divided" isStandalone data-testid="divided-link">
              문의하기
            </TextLink>
          </DisclosureItem>
        </DisclosureGroup>
      </Section>
      <Section id="one" title="두 줄 헤더 하나(Disclosure)">
        <Disclosure
          data-testid="one"
          title="배송지"
          subtitle="경기도 성남시 분당구 · 김민지"
        >
          <p style={{ margin: 0 }}>문 앞에 놓아 주십시오.</p>
        </Disclosure>
      </Section>
      <Section
        id="narrow-fold"
        title="좁은 너비에서만 접는 영역(collapseBelow) — 부모 768 · 767 · 1024"
      >
        {[768, 767].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <Disclosure
              data-testid={`cb-${w}`}
              title="기간"
              subtitle="최근 30일"
              collapseBelow={768}
            >
              <p style={{ margin: 0 }} data-testid={`cb-${w}-body`}>
                2026.10.27 - 2026.11.25
              </p>
            </Disclosure>
          </div>
        ))}
        <div style={{ width: "min(1000px, 100%)" }}>
          <Disclosure
            data-testid="cb-1024"
            title="상태"
            subtitle="전체"
            collapseBelow={1024}
          >
            <p style={{ margin: 0 }}>승인 대기 · 출고 준비</p>
          </Disclosure>
        </div>
      </Section>
      <Section
        id="latest"
        title="공지 접기 — 최신 하나를 보임 · 부모 560 · 559"
      >
        {[560, 559].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <LatestFold
              data-testid={`notice-${w}`}
              title="공지"
              latest={NOTICES[0]}
              items={NOTICES}
              more={{ label: "공지 모두 보기", href: "#notices" }}
            />
          </div>
        ))}
        <LatestFold
          data-testid="notice-one"
          title="공지"
          latest={NOTICES[0]}
          items={[NOTICES[0]]}
        />
      </Section>
      <Section id="in-table" title="표 셀 안 · 리스트 안(부모 360)">
        <div style={{ width: "min(360px, 100%)" }}>
          <table style={{ width: "100%", tableLayout: "fixed" }}>
            <tbody>
              <tr>
                <td>
                  <DisclosureGroup data-testid="in-cell">
                    <DisclosureItem id="x" title={KO60}>
                      {EN60}
                    </DisclosureItem>
                  </DisclosureGroup>
                </td>
              </tr>
            </tbody>
          </table>
          <ul style={{ margin: 0, paddingInlineStart: 16 }}>
            <li>
              <DisclosureGroup variant="card">
                <DisclosureItem id="y" title={EN60}>
                  {KO60}
                </DisclosureItem>
              </DisclosureGroup>
            </li>
          </ul>
        </div>
      </Section>
    </>
  )
}
