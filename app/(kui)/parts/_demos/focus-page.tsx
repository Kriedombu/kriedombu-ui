import { Button, Field, FocusPage, Panel } from "kriedombu-ui"

import { Section } from "./_section"

function Card() {
  return (
    <Panel as="div" data-testid="fo-panel">
      <Field label="메일" name="email" type="email" />
      <Button fullWidth>로그인</Button>
    </Panel>
  )
}

export default function FocusPageDemo() {
  return (
    <>
      <Section
        id="center"
        title="가운데(center · 기본) — 한 열 최대 400 · 화면 높이 틀"
        note="셸 밖에서 한 가지 일(로그인 · 가입) — PlainFrame 안에 둔다. 로고 줄과 판 사이 16"
      >
        <FocusPage data-testid="fo-center">
          <p data-testid="fo-name">견본 관리</p>
          <Card />
        </FocusPage>
      </Section>
      <Section
        id="split"
        title="둘로 나눔(split) — 부모 760부터 소개와 반반 · 아래는 위아래"
      >
        <FocusPage
          data-testid="fo-split"
          layout="split"
          aside={{
            label: "소개",
            "data-testid": "fo-intro",
            children: (
              <>
                <h2>소개</h2>
                <p>거래처 전용 주문 관리</p>
              </>
            ),
          }}
        >
          <Card />
        </FocusPage>
      </Section>
    </>
  )
}
