// 44 DetailList — 서버 컴포넌트 데모(auto는 CSS로 정함)
import { Button, DetailList, DetailRow, Panel, TextLink } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const ITEMS = [
  { label: "주문번호", value: "OR-1124-03" },
  { label: "주문일", value: "2026.11.24" },
  { label: "거래처", value: "나란상사" },
  { label: "결제 수단", value: "무통장 입금" },
  { label: "배송 메모", value: "문 앞에 두어 주십시오", isPrintHidden: true },
  { label: "담당자", value: null },
]

export default function DetailListDemo() {
  return (
    <>
      <Section id="auto" title="auto — 패널 밖은 boxed, 패널 안은 lined">
        <div className="demo-col">
          <DetailList data-testid="auto-out" items={ITEMS} />
          <Panel title="주문 정보" data-testid="panel">
            <DetailList data-testid="auto-in" items={ITEMS} />
          </Panel>
        </div>
      </Section>
      <Section id="variants" title="boxed · lined · bare">
        <div className="demo-col">
          <DetailList
            data-testid="boxed"
            variant="boxed"
            items={ITEMS.slice(0, 3)}
          />
          <DetailList
            data-testid="lined"
            variant="lined"
            items={ITEMS.slice(0, 3)}
          />
          <DetailList
            data-testid="bare"
            variant="bare"
            items={ITEMS.slice(0, 3)}
          />
          <DetailList
            data-testid="one"
            variant="lined"
            items={ITEMS.slice(0, 1)}
          />
        </div>
      </Section>
      <Section
        id="values"
        title="빈 값 · 0 · 「없음」 · 설명 · 줄 끝 동작 · 버튼이 있는 값 · 자식으로"
      >
        <DetailList data-testid="values" variant="boxed">
          <DetailRow data-testid="v-null" label="담당자" value={null} />
          <DetailRow data-testid="v-undef" label="부서" value={undefined} />
          <DetailRow data-testid="v-empty" label="메모" value="" />
          <DetailRow data-testid="v-zero" label="환불" value={0} />
          <DetailRow data-testid="v-none" label="쿠폰" value="없음" />
          <DetailRow
            data-testid="v-note"
            label="입금 계좌"
            value="국민 123-45-6789"
            note="예금주 (주)크리돔부"
          />
          {/* 줄 끝 동작은 값 오른쪽 끝의 글 링크(75 sub)나 작은 버튼(명세 30의 44 상태) */}
          <DetailRow
            data-testid="v-action"
            label="배송지"
            value="경기도 성남시 분당구 판교역로 1"
            action={
              <TextLink
                href="/parts/detail-list?edit=address"
                variant="sub"
                isStandalone
                aria-label="배송지 수정"
              >
                수정
              </TextLink>
            }
          />
          <DetailRow
            data-testid="v-action-btn"
            label="연락처"
            value="010-1234-5678"
            action={
              <Button size="sm" variant="outline" aria-label="연락처 수정">
                수정
              </Button>
            }
          />
          <DetailRow
            data-testid="v-button"
            label="세금계산서"
            value={
              <>
                발행 요청 전입니다
                <Button size="sm" variant="outline">
                  발행 요청
                </Button>
              </>
            }
          />
        </DetailList>
      </Section>
      {/* 스크린샷 비교 짝(데모 44+의 두 줄 — 줄 끝 동작 · 값 아래 설명)과 같은 글 · 같은 줄 수 */}
      <Section id="sample" title="시안 44+와 같은 두 줄">
        <DetailList data-testid="kv" variant="boxed">
          <DetailRow
            data-testid="kv-action"
            label="용도"
            value="선물"
            action={
              <TextLink
                href="/parts/detail-list?edit=use"
                variant="sub"
                isStandalone
                aria-label="용도 변경"
              >
                변경
              </TextLink>
            }
          />
          <DetailRow
            data-testid="kv-note"
            label="정미율"
            value="50%"
            note="쌀을 깎고 남은 비율입니다."
          />
        </DetailList>
      </Section>
      <Section id="long" title="긴 이름 · 긴 값">
        <div className="demo-col">
          <DetailList
            data-testid="long-boxed"
            variant="boxed"
            items={[
              { label: KO60, value: "짧은 값" },
              { label: "상품", value: EN60 },
              { label: "금액", value: "120,000,000,000원" },
            ]}
          />
          <DetailList
            data-testid="long-lined"
            variant="lined"
            items={[
              { label: KO60, value: KO60 },
              { label: "짧음", value: "값" },
            ]}
          />
        </div>
      </Section>
      <Section id="columns" title="columns — 셋 · 넷">
        <div
          className="demo-scroll"
          data-scroll-x=""
          role="region"
          aria-label="columns 셋 · 넷"
          tabIndex={0}
        >
          {[640, 639, 900, 899].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <DetailList
                data-testid={`col-${w}`}
                variant="columns"
                columns={w >= 899 ? 4 : 3}
                items={[
                  { label: "주문", value: "1,204건" },
                  { label: "매출", value: "48,200,000원" },
                  { label: "환불", value: "− 120,000원" },
                  ...(w >= 899 ? [{ label: "평균", value: "40,033원" }] : []),
                ]}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="stack" title="narrow stack · two — 부모 640 · 639">
        <div className="demo-scroll" data-scroll-x="">
          {[640, 639].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <DetailList
                data-testid={`stack-${w}`}
                variant="boxed"
                narrow="stack"
                items={ITEMS.slice(0, 2)}
              />
              <DetailList
                data-testid={`two-${w}`}
                variant="boxed"
                items={ITEMS.slice(0, 2)}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="fixed" title="nameWidth — 나란히 선 두 목록">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <div className="demo-box" style={{ width: 280 }}>
            <DetailList
              data-testid="fixed-a"
              variant="bare"
              nameWidth="6rem"
              items={[
                { label: "상호", value: "나란상사" },
                { label: "대표", value: "김민지" },
              ]}
            />
          </div>
          <div className="demo-box" style={{ width: 280 }}>
            <DetailList
              data-testid="fixed-b"
              variant="bare"
              nameWidth="6rem"
              items={[
                { label: "사업자등록번호", value: "123-45-67890" },
                { label: "주소", value: "서울" },
              ]}
            />
          </div>
        </div>
      </Section>
      <Section id="empty" title="줄 0개">
        <DetailList data-testid="empty" items={[]} />
      </Section>
    </>
  )
}
