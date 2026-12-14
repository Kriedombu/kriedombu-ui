// 예제 페이지 · 폼 템플릿 FormPage — 값을 입력해 주문하는 화면(주문서). 셸은 SiteFrame(site-frame.tsx)
// 영역: 헤더 → 액션 바(취소 · 주문하기) → 본문(입력 패널들) + 사이드 영역(결제 금액). 폼 요소는 앱이 템플릿 밖을 감싸고 주요 액션은 { type: "submit" } 데이터
// 결제 금액이 내릴 때 sticky로 붙는 것은 템플릿이 사이드 영역째(asideSticky) — 패널에 sticky를 걸지 않는다
// 입력 칸 너비는 width 열거형(half …)만 — 필드 사이 간격은 패널 안의 Stack이 정한다
import {
  Checkbox,
  Field,
  FormPage,
  Panel,
  RadioGroup,
  Stack,
  SummaryPanel,
  TextArea,
  TotalsList,
} from "kriedombu-ui"

const PATH = "/examples/form-page"

export default function CheckoutPage() {
  return (
    // 주문 값은 POST로 — GET이면 이름 · 연락처 · 주소가 주소창 · 기록에 남는다(컴포지션 린트 no-implicit-get)
    <form aria-label="주문서" action={PATH} method="post">
      <FormPage
        header={{
          title: "주문서",
          description: "배송지와 결제 수단을 고릅니다.",
        }}
        secondaryActions={[
          { label: "장바구니로", href: "/examples/list-page" },
        ]}
        primaryAction={{ label: "주문하기", type: "submit" }}
        asideSticky
        aside={
          <SummaryPanel title="결제 금액">
            <TotalsList
              items={[
                { label: "택배 박스 3호 × 40", value: "48,000원" },
                { label: "에어캡 롤 50m × 2", value: "36,000원" },
                { label: "배송비", value: "3,000원" },
              ]}
              total={{ label: "합계", value: "87,000원" }}
            />
          </SummaryPanel>
        }
      >
        <Panel title="받는 곳" headingLevel={2}>
          <Stack>
            <Field label="받는 분" name="name" autoComplete="name" isRequired />
            <Field
              label="전화번호"
              name="tel"
              autoComplete="tel"
              width="half"
              isRequired
            />
            <Field
              label="주소"
              name="address"
              autoComplete="street-address"
              isRequired
            />
            <TextArea label="요청 사항" name="memo" rows={3} maxLength={200} />
          </Stack>
        </Panel>
        <Panel title="결제" headingLevel={2}>
          <Stack>
            <RadioGroup
              label="결제 수단"
              name="pay"
              defaultValue="transfer"
              options={[
                { value: "transfer", label: "계좌 이체" },
                { value: "card", label: "법인 카드" },
                { value: "later", label: "월말 정산" },
              ]}
            />
            <Checkbox name="agree" isRequired>
              주문 내용을 확인했고 결제에 동의합니다
            </Checkbox>
          </Stack>
        </Panel>
      </FormPage>
    </form>
  )
}
