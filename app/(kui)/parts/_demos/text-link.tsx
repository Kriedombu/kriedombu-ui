"use client"

import { Alert, ErrorSummary, Panel, TextLink } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const ORDERS = [
  ["OR-1124-03", "한빛식품"],
  ["OR-1124-04", "온누리 농산물 영농조합법인 경기남부지점 온라인 구매 담당"],
]

export default function TextLinkDemo() {
  return (
    <>
      <Section id="text" title="글 속(text)">
        <p data-testid="para">
          자세한 것은{" "}
          <TextLink data-testid="inner" href="/parts/button">
            배송 안내
          </TextLink>
          를 보십시오.
        </p>
        <Panel title="패널 안">
          <p>
            찾는 답이 없으면{" "}
            <TextLink data-testid="in-panel" href="#text">
              문의하기
            </TextLink>
            를 이용해 주십시오.
          </p>
        </Panel>
      </Section>
      <Section id="cells" title="표 셀(cell · sub)">
        <div
          className="demo-scroll"
          data-scroll-x=""
          tabIndex={0}
          role="region"
          aria-label="주문 표"
        >
          <table>
            <thead>
              <tr>
                <th style={{ textAlign: "start" }}>주문번호</th>
                <th style={{ textAlign: "start" }}>거래처</th>
              </tr>
            </thead>
            <tbody>
              {ORDERS.map(([id, co], i) => (
                <tr key={id}>
                  <td>
                    <TextLink
                      data-testid={`in-table-${i}`}
                      href={`#order-${id}`}
                      isStandalone
                    >
                      {id}
                    </TextLink>
                  </td>
                  <td>
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        minWidth: 0,
                      }}
                    >
                      <TextLink
                        data-testid={`cell-${i}`}
                        variant="cell"
                        href={`#co-${i}`}
                      >
                        {co}
                      </TextLink>
                      <TextLink
                        data-testid={`sub-${i}`}
                        variant="sub"
                        href={`#only-${i}`}
                        aria-label={`이 거래처만 보기: ${co.slice(0, 4)}`}
                      >
                        이 거래처만 보기
                      </TextLink>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section id="notice" title="얼럿 · 필드 오류 · 오류 요약">
        <Alert
          tone="warning"
          title="한도가 얼마 남지 않았습니다"
          description={
            <>
              남은 한도 320,000원입니다.{" "}
              <TextLink data-testid="in-alert" href="#limit">
                한도 보기
              </TextLink>
            </>
          }
        />
        <p data-testid="field-error" style={{ color: "var(--danger)" }}>
          이미 쓰는 사업자 번호입니다.{" "}
          <TextLink data-testid="in-error" href="#login">
            로그인
          </TextLink>
        </p>
        <ErrorSummary
          items={[
            {
              key: "name",
              label: "상품명",
              message: "입력해 주십시오",
              href: "#tl-name",
            },
          ]}
        />
        <input
          id="tl-name"
          aria-label="상품명"
          className="max-w-full min-w-0 border px-2"
        />
        <p data-testid="inherit-line" style={{ color: "var(--muted)" }}>
          출처:{" "}
          <TextLink data-testid="inherit" tone="inherit" href="#notice">
            회의록 11월 24일
          </TextLink>
        </p>
      </Section>
      <Section id="external" title="새 탭 · 전화 · 메일">
        <p>
          <TextLink
            data-testid="external"
            href="https://example.com"
            isExternal
          >
            사업자 정보 확인
          </TextLink>
        </p>
        <p>
          <TextLink data-testid="tel" href="tel:0212345678">
            02-1234-5678
          </TextLink>{" "}
          <TextLink data-testid="mail" href="mailto:help@example.com">
            help@example.com
          </TextLink>
        </p>
      </Section>
      <Section id="standalone" title="혼자 선 링크">
        <div>
          <TextLink data-testid="alone" href="#all" isStandalone>
            전체 보기
          </TextLink>
        </div>
        {/* 세로 flex 영역 — 링크가 영역 너비로 늘어도 글은 시작 쪽 */}
        <div className="flex flex-col gap-1" data-testid="alone-col">
          <TextLink data-testid="alone-stretch" href="#all" isStandalone>
            데모 항목 05
          </TextLink>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <p>
          <TextLink href="#long-1">{KO60}</TextLink>
        </p>
        <p>
          <TextLink data-testid="long-en" href="#long-2">
            {EN60}
          </TextLink>
        </p>
      </Section>
    </>
  )
}
