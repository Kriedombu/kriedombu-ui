import { Alert, Button, Field, FocusPage } from "kriedombu-ui"

import { Section } from "./_section"

/** 판 안 내용(폼) — 판 · 제목은 템플릿이 그린다(결정 162 G15) */
function Form() {
  return (
    <>
      <Field label="메일" name="email" type="email" />
      <Button fullWidth>로그인</Button>
    </>
  )
}

const HEADER = { title: "로그인", description: "데모 관리에 로그인합니다." }

export default function FocusPageDemo() {
  return (
    <>
      <Section
        id="center"
        title="가운데(center · 기본) — 한 열 최대 400 · 화면 높이 템플릿"
        note="셸 밖에서 한 가지 일(로그인 · 가입) — PlainFrame 안에 둔다. 판 · 제목(판 안 맨 위 h1 — --kui-t 700) · 설명은 템플릿이 그린다(header) · 로고 줄(top)과 판 사이 16"
      >
        <FocusPage
          data-testid="fo-center"
          header={HEADER}
          top={<p data-testid="fo-name">데모 관리</p>}
        >
          <Form />
        </FocusPage>
      </Section>
      <Section
        id="notice"
        title="알림(notice) — 판 밖 위(결정 148) · 로고 줄 → 알림 → 판 사이 16"
      >
        <FocusPage
          data-testid="fo-notice"
          header={HEADER}
          top={<p>데모 관리</p>}
          notice={
            <Alert
              tone="danger"
              live="alert"
              title="메일이나 비밀번호가 맞지 않습니다"
              description="3번 더 틀리면 10분 동안 로그인할 수 없습니다."
            />
          }
        >
          <Form />
        </FocusPage>
      </Section>
      <Section
        id="split"
        title="둘로 나눔(split) — 부모 760부터 소개와 반반 · 아래는 위아래"
      >
        <FocusPage
          data-testid="fo-split"
          layout="split"
          header={HEADER}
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
          <Form />
        </FocusPage>
      </Section>
    </>
  )
}
