// 42 List — 서버 컴포넌트 데모
import { List, ListRow, Panel, StatusBadge, Tag } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const P = "/parts/list"
const orders = (link: boolean) => [
  <ListRow
    key="a"
    data-testid={link ? "row-link" : "row-read"}
    href={link ? `${P}?o=1` : undefined}
    title="OR-1124-03 · 이중골 택배 박스 A-12 외 3건"
    description="2026.11.24 · 나란상사"
    meta="1,284,500원"
    isMetaStrong
  />,
  <ListRow
    key="b"
    href={link ? `${P}?o=2` : undefined}
    title="OR-1124-02 · 냉장 배송용 은박 보냉 박스"
    description="2026.11.24"
    meta={<StatusBadge tone="info">출고 준비</StatusBadge>}
  />,
  <ListRow
    key="c"
    href={link ? `${P}?o=3` : undefined}
    title="OR-1123-11 · 불투명 폴리 봉투(대) 외 12건"
    description="2026.11.23"
    meta="4,920,000원"
    isMetaStrong
  />,
]

export default function ListDemo() {
  return (
    <>
      <Section id="variants" title="plain · card · flush — 누르는 항목">
        <div className="demo-col">
          <List data-testid="plain" label="최근 주문(plain)">
            {orders(true)}
          </List>
          <List data-testid="card" label="최근 주문(card)" variant="card">
            {orders(true)}
          </List>
          <Panel title="최근 주문" data-testid="flush-panel">
            <List data-testid="flush" label="최근 주문(flush)" variant="flush">
              {orders(true)}
            </List>
          </Panel>
        </div>
      </Section>
      <Section id="read" title="읽는 항목(card) · 한 항목">
        <div className="demo-col">
          <List data-testid="read-card" label="주문 품목" variant="card">
            {orders(false)}
          </List>
          <List data-testid="one" label="한 항목" variant="card">
            <ListRow title="크라프트 쇼핑백 무지(중)" meta="87,000원" />
          </List>
        </div>
      </Section>
      <Section id="notice" title="공지 — 이름만 링크 · 안 읽음 · 중요 배지">
        <h3 id="notice-title" className="text-sm font-semibold">
          공지사항
        </h3>
        <List data-testid="notice" aria-labelledby="notice-title">
          <ListRow
            data-testid="unread"
            titleHref={`${P}?n=1`}
            title="설 연휴 배송 일정 안내"
            meta="2026.11.25"
            isUnread
            badge={<Tag>중요</Tag>}
          />
          <ListRow
            data-testid="read"
            titleHref={`${P}?n=2`}
            title="11월 정기 점검 안내"
            meta="2026.11.20"
          />
        </List>
      </Section>
      <Section id="notes" title="상태 글 · 모두 있는 항목 · 하나도 없는 항목">
        <List data-testid="notes" label="담은 품목" variant="card">
          <ListRow
            data-testid="full"
            badge={<Tag>묶음</Tag>}
            title="냉동 보관용 아이스팩 대형"
            description="10개 묶음"
            note="재고가 3개 남았습니다"
            noteTone="warning"
            meta="58,000원"
          />
          <ListRow
            data-testid="danger"
            title="감열 라벨지 100×150"
            note="판매가 중지되어 주문할 수 없습니다"
            noteTone="danger"
          />
          <ListRow data-testid="bare" title="크라프트 쇼핑백" />
        </List>
      </Section>
      <Section
        id="marker"
        title="이름 앞 표시 marker — 체크(본 것) · 점(안 본 것) · 배지와 함께(표시가 앞) · 두 줄 이름"
      >
        <div className="demo-col">
          <Panel title="안내 읽기" data-testid="marker-panel">
            <List data-testid="marker" label="안내" variant="flush">
              <ListRow
                data-testid="mk-check"
                href={`${P}?m=1`}
                marker="check"
                title="입주 안내"
                description="읽음"
              />
              <ListRow
                data-testid="mk-disc"
                href={`${P}?m=2`}
                marker="disc"
                title="회의실 예약 규칙"
                description="읽지 않음"
              />
              <ListRow
                data-testid="mk-badge"
                href={`${P}?m=3`}
                marker="disc"
                badge={<Tag>새 글</Tag>}
                title="보안 출입 카드 발급"
              />
            </List>
          </Panel>
          <div style={{ width: 280 }}>
            <List data-testid="marker-two" label="두 줄 이름" variant="card">
              <ListRow
                data-testid="mk-two"
                marker="check"
                title="공용 주방 냉장고는 금요일 저녁마다 비웁니다"
              />
            </List>
          </div>
        </div>
      </Section>
      <Section
        id="chevron"
        title="줄 끝 화살표 chevron — 줄 끝 · 세로 가운데 · 부모 400(meta가 다음 줄)에도 줄 끝 · href 없는 줄은 그리지 않음 · 오른쪽에서 왼쪽 글"
      >
        <div className="demo-col">
          <div style={{ width: "min(400px, 100%)" }}>
            <Panel title="안내" data-testid="chev-panel">
              <List
                data-testid="chev-flush"
                label="안내(flush)"
                variant="flush"
              >
                <ListRow
                  data-testid="chev-a"
                  href={`${P}?c=1`}
                  chevron
                  title="입주 안내"
                  description="출입 · 주차 · 우편"
                  meta="2026.12.01"
                />
                <ListRow
                  data-testid="chev-b"
                  href={`${P}?c=2`}
                  chevron
                  title="회의실 예약 규칙"
                />
                <ListRow
                  data-testid="chev-read"
                  chevron
                  title="읽는 줄 — 화살표 없음"
                />
              </List>
            </Panel>
          </div>
          <div style={{ width: "min(400px, 100%)" }}>
            <List data-testid="chev-card" label="안내(card)" variant="card">
              <ListRow
                data-testid="chev-c"
                href={`${P}?c=3`}
                chevron
                marker="disc"
                title="공용 주방 냉장고는 금요일 저녁마다 비웁니다"
                meta="새 글"
              />
            </List>
          </div>
          <div className="demo-scroll" data-scroll-x="">
            <div className="demo-box" style={{ width: 640 }}>
              <List data-testid="chev-wide" label="안내(넓음)" variant="card">
                <ListRow
                  data-testid="chev-d"
                  href={`${P}?c=4`}
                  chevron
                  title="보안 출입 카드 발급"
                  description="신분증을 지참합니다"
                  meta="2026.11.20"
                />
              </List>
            </div>
          </div>
          <div style={{ width: "min(400px, 100%)" }} dir="rtl">
            <List data-testid="chev-rtl" label="안내(rtl)" variant="card">
              <ListRow
                data-testid="chev-e"
                href={`${P}?c=5`}
                chevron
                title="Right to left"
              />
            </List>
          </div>
        </div>
      </Section>
      <Section id="long" title="긴 글 · 큰 금액">
        <List data-testid="long" label="긴 글" variant="card">
          <ListRow
            href={`${P}?l=1`}
            title={KO60}
            description={EN60}
            meta="120,000,000,000원"
            isMetaStrong
          />
          <ListRow title={EN60} meta={KO60} />
        </List>
      </Section>
      <Section id="empty" title="항목 0개 — 기본 빈 글 · 앱의 글">
        <List data-testid="empty" label="빈 목록" />
        <List
          data-testid="empty-app"
          label="빈 목록"
          empty={<p>담은 상품이 없습니다.</p>}
        />
      </Section>
      <Section id="widths" title="부모 561 · 560 · 559 · 360">
        <div className="demo-scroll" data-scroll-x="">
          {[561, 560, 559, 360].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <List data-testid={`w-${w}`} label={`너비 ${w}`} variant="card">
                <ListRow
                  href={`${P}?w=${w}`}
                  title="OR-1124-03 · 이중골 택배 박스 A-12 외 3건"
                  description="2026.11.24"
                  meta="120,000,000,000원"
                />
              </List>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
