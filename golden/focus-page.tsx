// 황금 페이지 · 가운데 한 장 틀 FocusPage(D10 ⑤) — 셸 밖에서 한 가지 일만 하는 화면(로그인 · split). 셸은 PlainFrame(plain-frame.tsx)
// split: 부모 760부터 소개 칸과 반반, 아래는 위아래. 한 열은 최대 400(--kui-focus-max) — 폭을 손으로 정하지 않는다
// 한 열 안은 판 하나(Panel) — 페이지 제목(h1)은 판 안 SectionHead level 1
import {
  Button,
  Checkbox,
  Field,
  FocusPage,
  Panel,
  PasswordField,
  Prose,
  SectionHead,
  Stack,
  TextLink,
} from "kriedombu-ui"

export default function LoginPage() {
  return (
    <FocusPage
      layout="split"
      aside={{
        label: "자재몰 관리 소개",
        children: (
          <Prose>
            <p>
              자재몰 관리에서 주문 승인 · 출고 · 정산을 한곳에서 처리합니다.
            </p>
          </Prose>
        ),
      }}
    >
      <Panel as="div">
        <form aria-label="로그인" action="/golden/overview-page">
          <Stack>
            <SectionHead
              title="로그인"
              level={1}
              description="관리자 계정으로 들어갑니다."
            />
            <Field
              label="아이디"
              name="id"
              autoComplete="username"
              isRequired
            />
            <PasswordField
              label="비밀번호"
              name="pw"
              autoComplete="current-password"
              isRequired
            />
            <Checkbox name="keep">로그인 상태 유지</Checkbox>
            <Button type="submit" fullWidth>
              로그인
            </Button>
            <TextLink href="/golden/list-page">처음 화면으로</TextLink>
          </Stack>
        </form>
      </Panel>
    </FocusPage>
  )
}
