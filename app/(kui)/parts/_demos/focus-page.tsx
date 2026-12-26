import { Alert, Button, Field, FocusPage, TextLink } from "kriedombu-ui"

import { Section } from "./_section"

/** 패널 안 내용(폼) — 패널 · 제목은 템플릿이 그린다 */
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
        note="셸 밖에서 한 가지 일(로그인 · 가입) — PlainFrame 안에 둔다. 패널 · 제목(패널 안 맨 위 h1 — --kui-t 700) · 설명은 템플릿이 그린다(header) · 로고 행(top)과 패널 사이 16"
      >
        <FocusPage
          data-testid="fo-center"
          header={{ ...HEADER, "data-testid": "fo-center-head" }}
          top={<p data-testid="fo-name">데모 관리</p>}
        >
          <Form />
        </FocusPage>
      </Section>
      <Section
        id="notice"
        title="얼럿(notice) — 패널 밖 위 · 로고 행 → 얼럿 → 패널 사이 16"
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
        id="bottom"
        title="패널 아래(bottom) — 가입 링크 · 도움말 · 패널 밖 · 사이 16"
        note="패널 밑 앱 노드 — 서피스가 아니라 패널을 하나 더 두지 않음(top과 짝)"
      >
        <FocusPage
          data-testid="fo-bottom"
          header={HEADER}
          top={<p>데모 관리</p>}
          bottom={
            <p data-testid="fo-bottom-text">
              계정이 없으면 <TextLink href="#bottom">가입 신청</TextLink>
            </p>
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
