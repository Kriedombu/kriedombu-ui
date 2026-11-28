// 45 TotalsList — 서버 컴포넌트 견본
import { BusyMark, TotalsList } from "kriedombu-ui"

import { KO60, Section } from "./_section"

const BASE = [
  { label: "상품 금액(4건)", value: "1,254,500원" },
  { label: "배송비", value: "30,000원" },
  { label: "할인", value: "− 50,000원" },
]

export default function TotalsListDemo() {
  return (
    <>
      <Section id="basic" title="금액 줄 · 합계 · 지난 합계">
        <div className="demo-box" style={{ maxWidth: 360 }}>
          <TotalsList
            data-testid="basic"
            items={BASE}
            total={{ label: "합계", value: "1,234,500원" }}
            note="지난 견적 합계 1,300,000원"
          />
        </div>
      </Section>
      <Section id="big" title="큰 금액 · 긴 이름 — 360 · 320">
        <div
          className="demo-scroll"
          data-scroll-x=""
          role="region"
          aria-label="큰 금액 · 긴 이름 360 · 320"
          tabIndex={0}
        >
          {[360, 320].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <TotalsList
                data-testid={`big-${w}`}
                items={[
                  { label: KO60, value: "310,000,000원" },
                  { label: "배송비", value: "120,000,000,000원" },
                ]}
                total={{ label: "합계", value: "120,310,000,000원" }}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="alone" title="합계만 — 위 선 없음">
        <div className="demo-box" style={{ maxWidth: 360 }}>
          <TotalsList
            data-testid="alone"
            items={[]}
            total={{ label: "합계", value: "0원" }}
          />
        </div>
      </Section>
      <Section id="busy" title="다시 세는 중 — 앱이 값 자리에 도는 표시">
        <div className="demo-box" style={{ maxWidth: 360 }}>
          <TotalsList
            data-testid="busy"
            items={BASE.slice(0, 2)}
            total={{
              label: "합계",
              value: <BusyMark label="합계를 다시 계산하는 중" />,
            }}
          />
        </div>
      </Section>
      <Section id="empty" title="줄도 합계도 없음">
        <TotalsList data-testid="empty" items={[]} total={null} />
      </Section>
    </>
  )
}
