// 예제 페이지 · 문서 + 패널 템플릿 DocumentPage — 문서를 한 건씩 앞뒤로 이동하며 검토하는 화면(계약서 검토). 셸은 AdminFrame(admin-frame.tsx)
// 영역: 위 행(뒤로 · 제목 h1 · 앞뒤 이동) → 남은 높이를 채우는 본문. 본문은 SplitPane 두 영역(문서 · 검토 영역) — 영역마다 따로 스크롤
// 위 행은 데이터(bar)로만 받는다 — 제목 · 뒤로 링크 · 앞뒤 주소
import {
  DetailList,
  DocumentPage,
  Prose,
  SplitPane,
  Stack,
  StatusBadge,
  TextArea,
} from "kriedombu-ui"

const PATH = "/examples/document-page"

export default function ContractReviewPage() {
  return (
    <DocumentPage
      bar={{
        back: { href: "/examples/overview-page", label: "대시보드" },
        title: "거래 기본 계약서 — 나란상사",
        pager: { total: 3, value: 1, prevHref: null, nextHref: `${PATH}?n=2` },
      }}
    >
      <SplitPane label="문서와 검토 영역 사이">
        <Prose>
          <h2>제1조 목적</h2>
          <p>
            이 계약은 자재몰(이하 공급자)과 나란상사(이하 구매자) 사이의 포장
            자재 거래에 관한 기본 사항을 정합니다.
          </p>
          <h2>제2조 주문과 승인</h2>
          <p>
            구매자는 주문서로 주문하고, 공급자는 영업일 하루 안에 승인 여부를
            알립니다. 재고가 부족하면 나눠 보낼 수 있습니다.
          </p>
          <h2>제3조 대금</h2>
          <p>대금은 매월 말일에 정산하고 다음 달 10일까지 냅니다.</p>
        </Prose>
        <Stack gap="card">
          <DetailList
            items={[
              { label: "거래처", value: "나란상사" },
              { label: "계약 기간", value: "2026-12-01부터 1년" },
              {
                label: "상태",
                value: <StatusBadge tone="warning">검토 중</StatusBadge>,
              },
            ]}
          />
          <TextArea label="검토 의견" name="note" rows={4} maxLength={500} />
        </Stack>
      </SplitPane>
    </DocumentPage>
  )
}
